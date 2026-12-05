#!/usr/bin/env node
// Mở từng trang đã build bằng Chrome thật và kiểm tra những thứ chỉ lộ ra lúc chạy:
// lỗi console, cảnh 3D dựng được, hạt chạy, bấm vào khối mở được bảng chi tiết, đổi kịch bản ra số liệu khác.
//   node docs/simulation/verify.mjs                → kiểm tra mọi trang
//   node docs/simulation/verify.mjs access tenants → chỉ vài trang
// Cần Google Chrome trên máy (playwright dùng channel 'chrome', không cần tải browser riêng).
import { chromium } from 'playwright';
import { readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const docs = join(root, '..');
const want = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const systems = readdirSync(join(root, 'systems'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
const pages = systems.filter((s) => !want.length || want.includes(s))
  .map((s) => ({ sys: s, file: s === 'platform' ? join(docs, 'simulation-3d.html') : join(docs, 'simulation-3d', s + '.html') }))
  .filter((p) => existsSync(p.file));
if (!pages.length) { console.error('Không có trang nào đã build để kiểm tra.'); process.exit(1); }

const browser = await chromium.launch({ channel: 'chrome' });
let bad = 0;
for (const { sys, file } of pages) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
  page.on('pageerror', (e) => errs.push('pageerror: ' + String(e.message).slice(0, 300)));
  const notes = [];
  try {
    await page.goto(pathToFileURL(file).href, { waitUntil: 'load', timeout: 45000 });
    await page.waitForFunction(() => window.__sim && window.__sim.S && window.__sim.S.r, null, { timeout: 25000 });
    await page.waitForTimeout(1600);
    const probe = await page.evaluate(() => {
      const sim = window.__sim;
      const alive = () => document.querySelectorAll('canvas').length;
      const keys = sim.SYS.order;
      // Đổi sang kịch bản cuối rồi về kịch bản đầu, xem số liệu có đổi không.
      const before = sim.S.r.inn;
      const last = [...document.querySelectorAll('[data-preset]')].pop();
      if (last) last.click();
      const after = sim.P.rps;
      const first = document.querySelector('[data-preset]');
      if (first) first.click();        // về kịch bản đầu trước khi đo thông lượng
      // Mở bảng chi tiết của từng khối, xem có đủ mục không.
      const missing = [];
      for (const k of keys) {
        sim.showInfo(k);
        const d = document.getElementById('detail');
        const h2 = [...d.querySelectorAll('#dBody h2')].length;
        const live = (document.getElementById('dLive') || {}).textContent || '';
        if (!d.classList.contains('open') || h2 < 6 || !live.trim()) missing.push(k + (h2 < 6 ? ` (chỉ ${h2} mục)` : '') + (live.trim() ? '' : ' (thiếu số liệu trực tiếp)'));
      }
      document.getElementById('closeDetail').click();
      return { canvas: alive(), keys: keys.length, missing, before, after, presets: document.querySelectorAll('[data-preset]').length,
               chips: document.querySelectorAll('#chips button').length, intro: document.querySelectorAll('#introText section:not(.review)').length,
               toc: document.querySelectorAll('#introToc a').length, story: (document.getElementById('storyText').textContent || '').length };
    });
    if (!probe.canvas) notes.push('không có canvas 3D');
    if (probe.missing.length) notes.push('bảng chi tiết thiếu: ' + probe.missing.join(', '));
    if (probe.presets < 4) notes.push(`chỉ có ${probe.presets} kịch bản, cần ít nhất 4`);
    if (probe.chips !== probe.keys) notes.push(`có ${probe.chips} nút chọn module nhưng ${probe.keys} thành phần`);
    if (probe.intro < 5) notes.push(`bảng giới thiệu chỉ có ${probe.intro} mục`);
    if (probe.toc !== probe.intro) notes.push(`mục lục ${probe.toc} dòng nhưng có ${probe.intro} mục`);
    if (probe.story < 40) notes.push('lời diễn giải trống');
    // Hạt phải thực sự di chuyển.
    const moved = await page.evaluate(async () => {
      const read = () => window.__sim.S.tot.served;
      const a = read(); await new Promise((r) => setTimeout(r, 900)); return read() - a;
    });
    if (!(moved > 0)) notes.push('mô hình không chạy ở kịch bản đầu (tổng đã phục vụ không tăng)');
    // Mỗi kịch bản phải cho ra một trạng thái khác nhau, nếu không thì nút kịch bản là vô nghĩa.
    const distinct = await page.evaluate(async () => {
      const seen = new Set();
      for (const b of document.querySelectorAll('[data-preset]')) {
        b.click(); await new Promise((r) => setTimeout(r, 120));
        const r = window.__sim.S.r;
        seen.add([Math.round(r.inn), Math.round(r.served), Math.round(r.failed + r.blocked), Math.round((r.wait || 0) * 100)].join('|'));
      }
      return { seen: seen.size, total: document.querySelectorAll('[data-preset]').length };
    });
    if (distinct.seen < distinct.total) notes.push(`${distinct.total} kịch bản nhưng chỉ ${distinct.seen} cho ra trạng thái khác nhau`);
    // Thao tác giao diện: thu gọn, chủ đề, ẩn hiện bảng, tạm dừng, nút nhảy trong bảng giới thiệu.
    const ui = await page.evaluate(async () => {
      const sim = window.__sim, bad = [];
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const k0 = sim.SYS.order[0];
      // Bảng giới thiệu mở sẵn ở lần đầu, và nó chặn phím tắt, nên đóng trước.
      if (document.getElementById('intro').classList.contains('open')) document.getElementById('closeIntro').click();
      sim.showInfo(k0);
      const secs = () => [...document.querySelectorAll('#detail h2.sec')];
      document.getElementById('dFold').click();
      if (secs().some((h) => !h.classList.contains('closed'))) bad.push('"Thu gọn tất cả" không đóng hết mục');
      if (document.getElementById('dFold').textContent.trim() !== 'Mở tất cả') bad.push('nhãn nút thu gọn không đổi');
      document.getElementById('dFold').click();
      if (secs().some((h) => h.classList.contains('closed'))) bad.push('"Mở tất cả" không mở lại');
      // Thu gọn đúng một mục rồi để nguyên, lần tải lại sau sẽ kiểm tra là nó còn đóng.
      const one = secs()[1] || secs()[0];
      const secId = one.dataset.sec; one.click();
      if (!one.classList.contains('closed')) bad.push('bấm tiêu đề không thu gọn được mục');
      // Ô review và nút sao chép prompt.
      const note = 'ghi chú kiểm tra tự động';
      const ta = document.getElementById('rvText');
      ta.value = note; ta.dispatchEvent(new Event('input', { bubbles: true }));
      let copied = '';
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => { copied = t; } } });
      document.getElementById('rvCopy').click();
      await wait(120);
      if (!copied.includes(k0)) bad.push('prompt sao chép không nhắc tên module');
      if (!/systems\//.test(copied)) bad.push('prompt sao chép không chỉ ra thư mục cần sửa');
      // Kéo dãn bảng chi tiết.
      const dw = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue('--dw'), 10) || 0;
      const w0 = dw();
      const grip = document.getElementById('dGrip');
      grip.focus(); grip.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
      await wait(60);
      if (dw() === w0) bad.push('kéo dãn bảng chi tiết không đổi chiều rộng');
      document.getElementById('closeDetail').click();
      // Giao diện sáng và tối.
      const light0 = document.body.classList.contains('light');
      document.getElementById('themeBtn').click(); await wait(80);
      if (document.body.classList.contains('light') === light0) bad.push('nút đổi giao diện không đổi');
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 't', bubbles: true })); await wait(80);
      if (document.body.classList.contains('light') !== light0) bad.push('phím tắt T không đổi giao diện');
      // Ẩn hiện từng bảng và phím tắt H.
      const shown = () => !document.body.classList.contains('no-controls');
      const was = shown();
      document.querySelector('[data-toggle="controls"]').click();
      if (shown() === was) bad.push('nút ẩn bảng điều khiển không có tác dụng');
      document.querySelector('[data-toggle="controls"]').click();
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'h', bubbles: true }));
      if (shown()) bad.push('phím tắt H không ẩn hết bảng');
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'h', bubbles: true }));
      // Tạm dừng: tổng đã phục vụ phải đứng yên.
      document.querySelector('[data-toggle="running"]').click();
      const a = sim.S.tot.served; await wait(600);
      if (sim.S.tot.served - a > 0.5) bad.push('tạm dừng nhưng mô hình vẫn chạy');
      document.querySelector('[data-toggle="running"]').click();
      // Nút nhảy trong bảng giới thiệu mở đúng module.
      const goto = document.querySelector('#introText [data-goto]');
      if (!goto) bad.push('bảng giới thiệu không có nút nhảy nào');
      else {
        document.getElementById('openIntro').click(); await wait(60);
        goto.click(); await wait(120);
        const open = document.getElementById('detail').classList.contains('open');
        const title = (document.getElementById('dTitle').textContent || '');
        const want = (sim.INFO[goto.dataset.goto] || {}).title || '';
        if (!open || (want && !title.includes(want.split(':')[0]))) bad.push('nút nhảy không mở đúng module: ' + goto.dataset.goto);
        document.getElementById('closeDetail').click();
      }
      return { bad, secId, note };
    });
    notes.push(...ui.bad);
    // Tải lại: trạng thái thu gọn và ghi chú review phải còn nguyên.
    await page.reload({ waitUntil: 'load', timeout: 45000 });
    await page.waitForFunction(() => window.__sim && window.__sim.S && window.__sim.S.r, null, { timeout: 25000 });
    const kept = await page.evaluate(({ secId, note }) => {
      const sim = window.__sim, bad = [];
      sim.showInfo(sim.SYS.order[0]);
      const h = document.querySelector(`#detail h2[data-sec="${secId}"]`);
      if (!h) bad.push('không tìm lại được mục đã thu gọn: ' + secId);
      else if (!h.classList.contains('closed')) bad.push('trạng thái thu gọn không còn sau khi tải lại');
      if (document.getElementById('rvText').value !== note) bad.push('ghi chú review không còn sau khi tải lại');
      document.getElementById('closeDetail').click();
      return bad;
    }, { secId: ui.secId, note: ui.note });
    notes.push(...kept);
  } catch (e) { notes.push('ngoại lệ: ' + String(e.message).split('\n')[0].slice(0, 200)); }
  if (errs.length) notes.push('lỗi console: ' + [...new Set(errs)].slice(0, 3).join(' | '));
  await ctx.close();
  if (notes.length) { bad++; console.log(`FAIL [${sys}]\n   - ` + notes.join('\n   - ')); }
  else console.log(`OK   [${sys}]`);
}
await browser.close();
console.log(bad ? `\n${bad}/${pages.length} trang có vấn đề.` : `\nTất cả ${pages.length} trang đều chạy sạch.`);
process.exit(bad ? 1 : 0);
