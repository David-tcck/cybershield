#!/usr/bin/env node
// Ghép kit/ + systems/<khóa>/ thành MỘT file HTML cho MỖI hệ thống (không cần cài thêm gì).
//   node docs/simulation/build.mjs                 → build mọi hệ thống + kiểm tra
//   node docs/simulation/build.mjs --check         → chỉ kiểm tra, không ghi file
//   node docs/simulation/build.mjs --only access   → chỉ một hệ thống
//
// Cú pháp ghép (mỗi lệnh nằm riêng một dòng, trong chú thích JS hoặc HTML):
//   @include kit/<đường dẫn>          chèn một file của kit (dùng chung mọi trang)
//   @include system/<tên file>        chèn một file riêng của hệ thống đang build
//   @include-glob modules/*/<mẫu>     chèn file cùng tên của MỌI module, theo thứ tự tên thư mục (01-…, 02-…)
//   @include-glob modules/*/intro/*.html   chèn mọi mục giới thiệu, theo thứ tự TÊN FILE, bất kể module
//   @module-dirs                      sinh MODULE_DIRS, MODULE_FILES, MODULE_PARAMS và CONTEXT_MD
// Chuỗi {{TÊN}} trong HTML được thay bằng giá trị lấy từ SYS trong systems/<khóa>/system.js.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';

const root = dirname(fileURLToPath(import.meta.url));
const outDir = join(root, '..', 'simulation-3d');
const checkOnly = process.argv.includes('--check');
const onlyIdx = process.argv.indexOf('--only');
const only = onlyIdx > -1 ? process.argv[onlyIdx + 1] : null;

const systems = readdirSync(join(root, 'systems'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(root, 'systems', d.name, 'system.js')))
  .map((d) => d.name).sort();
if (!systems.length) { console.error('Không có hệ thống nào trong systems/'); process.exit(1); }
const targets = only ? systems.filter((s) => s === only) : systems;
if (only && !targets.length) { console.error(`Không có hệ thống "${only}". Có: ${systems.join(', ')}`); process.exit(1); }

// Đọc SYS của một hệ thống bằng cách import chính file system.js (một nguồn sự thật duy nhất).
async function loadSys(sys) {
  const dir = mkdtempSync(join(tmpdir(), 'sim3d-sys-'));
  try {
    const f = join(dir, 'system.mjs');
    writeFileSync(f, readFileSync(join(root, 'systems', sys, 'system.js'), 'utf8') + '\nexport default SYS;\n');
    return (await import(pathToFileURL(f).href)).default;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const META_KEYS = ['TITLE', 'LEAD', 'LOAD_TITLE', 'LOAD_LABEL', 'STATS_TITLE', 'IN_LABEL', 'LEGEND', 'INTRO_TITLE', 'INTRO_SUB', 'SYS_KEY', 'HUB_HREF'];

function buildOne(sys, SYS) {
  const sysDir = join('systems', sys);
  const problems = [];
  const modRoot = join(root, sysDir, 'modules');
  const moduleDirs = existsSync(modRoot)
    ? readdirSync(modRoot, { withFileTypes: true }).filter((d) => d.isDirectory() && /^\d\d[a-z]?-[a-z][a-z0-9-]*$/.test(d.name) && !existsSync(join(modRoot, d.name, 'REMOVED.md'))).map((d) => d.name).sort()
    : [];
  const keyOf = (dir) => dir.slice(dir.indexOf('-') + 1);
  const read = (p) => readFileSync(join(root, p), 'utf8').replace(/\n$/, '');
  const directive = /^\s*(?:\/\*|<!--) @(include|include-glob|module-dirs)(?: (\S+))? (?:\*\/|-->)$/;
  const jsParts = [];
  // Đường dẫn trong lệnh @include: kit/… lấy từ gốc, system/… và modules/… lấy từ thư mục hệ thống.
  const resolve = (p) => p.startsWith('kit/') ? p : join(sysDir, p.replace(/^system\//, ''));

  function glob(pattern) {
    const m = pattern.match(/^modules\/\*\/(.+)$/);
    if (!m) throw new Error(`@include-glob chỉ hỗ trợ modules/*/…: ${pattern}`);
    if (m[1].endsWith('/*.html')) {
      const sub = m[1].slice(0, -7), files = [];
      for (const d of moduleDirs) if (existsSync(join(modRoot, d, sub))) for (const f of readdirSync(join(modRoot, d, sub))) if (f.endsWith('.html') && !read(join(sysDir, 'modules', d, sub, f)).startsWith('<!-- removed')) files.push(join(sysDir, 'modules', d, sub, f));
      return files.sort((a, b) => basename(a).localeCompare(basename(b)));
    }
    return moduleDirs.map((d) => join(sysDir, 'modules', d, m[1])).filter((p) => existsSync(join(root, p)));
  }
  function expand(path, depth = 0) {
    if (depth > 5) throw new Error(`@include lồng quá sâu: ${path}`);
    if (!existsSync(join(root, path))) return '';          // file tùy chọn của hệ thống (controls/stats/scene) có thể không có
    return read(path).split('\n').map((line) => {
      const m = line.match(directive);
      if (!m) return line;
      if (m[1] === 'module-dirs') {
        const walk = (d, pre = '') => readdirSync(join(modRoot, d, pre), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).flatMap((e) => e.isDirectory() ? walk(d, pre + e.name + '/') : [pre + e.name]);
        const safe = (v) => JSON.stringify(v).replace(/</g, '\\u003c');
        const ctxPath = join(sysDir, 'CONTEXT.md');
        return [`const MODULE_DIRS = ${safe(Object.fromEntries(moduleDirs.map((d) => [keyOf(d), d])))};`,
          `const MODULE_FILES = ${safe(Object.fromEntries(moduleDirs.map((d) => [keyOf(d), walk(d)])))};`,
          `const MODULE_PARAMS = ${safe(Object.fromEntries(moduleDirs.map((d) => [keyOf(d), existsSync(join(modRoot, d, 'model.js')) ? [...read(join(sysDir, 'modules', d, 'model.js')).matchAll(/Object\.assign\(P, \{([^}]*)\}\)/g)].flatMap((m) => [...m[1].matchAll(/(\w+):/g)].map((x) => x[1])) : []])))};`,
          `const CONTEXT_MD = ${safe(existsSync(join(root, ctxPath)) ? read(ctxPath) : '(chưa có CONTEXT.md cho hệ thống này)')};`].join('\n');
      }
      const files = m[1] === 'include' ? [resolve(m[2])] : glob(m[2]);
      return files.map((f) => {
        const body = expand(f, depth + 1);
        if (f.endsWith('.js') && body) { jsParts.push({ file: f, body }); return `// ── ${f} ──\n${body}`; }
        return body;
      }).join('\n');
    }).join('\n');
  }

  let html = expand('kit/page.html');
  const meta = { ...SYS.text, TITLE: SYS.title, SYS_KEY: sys, INTRO_TITLE: SYS.introTitle || SYS.title, HUB_HREF: sys === 'platform' ? 'simulation-3d/index.html' : 'index.html' };
  for (const k of META_KEYS) html = html.split('{{' + k + '}}').join(meta[k] ?? '');
  const leftover = [...html.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]);
  for (const k of new Set(leftover)) problems.push(`Khung trang còn chỗ trống {{${k}}} mà SYS.text không điền`);

  const js = html.slice(html.indexOf('<script type="module">') + 22, html.lastIndexOf('</script>'));

  // 1) Cú pháp JS (không chạy).
  const dir = mkdtempSync(join(tmpdir(), 'sim3d-'));
  try {
    const file = join(dir, 'module.mjs');
    writeFileSync(file, js);
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (e) {
    console.error(`[${sys}] LỖI CÚ PHÁP JS (tên file nguồn nằm ở dòng chú thích "// ── … ──" ngay phía trên vị trí lỗi):\n` + (e.stderr ? e.stderr.toString() : e.message));
    process.exit(1);
  } finally { rmSync(dir, { recursive: true, force: true }); }

  // 2) Hợp đồng giữa kit và các module.
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) problems.push(`id="${id}" bị trùng trong HTML`);
  const idSet = new Set(ids);
  for (const p of jsParts) for (const m of p.body.matchAll(/\$\('([A-Za-z][\w-]*)'\)/g)) if (!idSet.has(m[1])) problems.push(`${p.file}: dùng $('${m[1]}') nhưng HTML không có id="${m[1]}"`);
  const order = SYS.order || [];
  for (const k of order) {
    const d = moduleDirs.find((x) => keyOf(x) === k);
    if (!d) { problems.push(`Thành phần "${k}" có trong SYS.order nhưng không có thư mục modules/NN-${k}/`); continue; }
    const info = existsSync(join(modRoot, d, 'info.js')) ? read(join(sysDir, 'modules', d, 'info.js')) : '';
    if (!new RegExp(`^INFO\\.${k} = \\{`, 'm').test(info)) problems.push(`modules/${d}/info.js thiếu "INFO.${k} = {"`);
    if (!new RegExp(`^SHORT\\.${k} = '`, 'm').test(info)) problems.push(`modules/${d}/info.js thiếu "SHORT.${k} = '…'"`);
    const io = existsSync(join(modRoot, d, 'io.js')) ? read(join(sysDir, 'modules', d, 'io.js')) : '';
    if (!new RegExp(`^INFO\\.${k}\\.io = \\{`, 'm').test(io)) problems.push(`modules/${d}/io.js thiếu "INFO.${k}.io = {" (đầu vào, đầu ra, ví dụ)`);
    for (const f of ['in', 'out', 'examples']) if (!new RegExp(`^  ${f}: \\[\\n`, 'm').test(io)) problems.push(`modules/${d}/io.js thiếu trường "${f}"`);
    for (const f of ['title', 'tag', 'role', 'how', 'use', 'issues', 'stack', 'live']) if (!new RegExp(`\\b${f}:`).test(info)) problems.push(`modules/${d}/info.js thiếu trường "${f}"`);
  }
  for (const d of moduleDirs) if (!order.includes(keyOf(d)) && keyOf(d) !== 'overview') problems.push(`Thư mục modules/${d}/ không khớp khóa nào trong SYS.order`);
  for (const p of jsParts) { const m = p.file.match(/modules[/\\]\d\d[a-z]?-([a-z][a-z0-9-]*)[/\\]/); if (m) for (const a of p.body.matchAll(/^(?:INFO|SHORT)\.([\w-]+) =/gm)) if (a[1] !== m[1]) problems.push(`${p.file}: gán nội dung cho khóa "${a[1]}" của module khác`); }
  const params = new Set([...js.matchAll(/Object\.assign\(P, \{([^}]*)\}\)/g)].flatMap((m) => [...m[1].matchAll(/(\w+):/g)].map((x) => x[1])).concat(Object.keys(SYS.params || {})));
  for (const m of html.matchAll(/data-(?:param|val)="([^"]+)"/g)) if (!params.has(m[1])) problems.push(`HTML có data-param/data-val="${m[1]}" nhưng không nơi nào khai báo P.${m[1]}`);
  for (const m of js.matchAll(/addScenario\('([\w-]+)', '[^']*', \{([^}]*)\}\)/g)) for (const x of m[2].matchAll(/(\w+):/g)) if (!params.has(x[1])) problems.push(`Kịch bản "${m[1]}" đặt tham số "${x[1]}" không tồn tại`);
  for (const m of html.matchAll(/data-goto="([^"]+)"/g)) if (!order.includes(m[1])) problems.push(`Phần giới thiệu có data-goto="${m[1]}" nhưng không có thành phần đó trong SYS.order`);
  if (!/const SCENARIO_BASE/.test(js)) problems.push('systems/' + sys + '/scenarios.js phải khai báo SCENARIO_BASE');
  if (!/function spawnRequest/.test(js)) problems.push('systems/' + sys + '/scene.js phải khai báo function spawnRequest()');
  const secIds = [...html.matchAll(/<section id="([^"]+)"/g)].map((m) => m[1]);

  if (problems.length) { console.error(`[${sys}] HỢP ĐỒNG BỊ LỆCH:\n- ` + [...new Set(problems)].join('\n- ')); process.exit(1); }
  return { html, summary: `${moduleDirs.length} module, ${order.length} thành phần, ${secIds.length} mục giới thiệu, ${idSet.size} id, ${params.size} tham số` };
}

const built = [];
for (const sys of targets) {
  const SYS = await loadSys(sys);
  if (SYS.key !== sys) { console.error(`[${sys}] SYS.key = "${SYS.key}" không khớp tên thư mục`); process.exit(1); }
  const { html, summary } = buildOne(sys, SYS);
  built.push({ sys, SYS, html, summary });
}

if (checkOnly) {
  for (const b of built) console.log(`OK [${b.sys}]: ${b.summary}`);
  console.log(`Đã kiểm tra ${built.length} hệ thống. Không ghi file.`);
  process.exit(0);
}
mkdirSync(outDir, { recursive: true });
for (const b of built) {
  const out = b.sys === 'platform' ? join(root, '..', 'simulation-3d.html') : join(outDir, b.sys + '.html');
  writeFileSync(out, b.html + '\n');
  console.log(`OK [${b.sys}] → ${out.replace(join(root, '..', '..') + '/', '')} (${(b.html.length / 1024).toFixed(0)} KB; ${b.summary})`);
}
// Trang danh sách: chỉ sinh lại khi build toàn bộ, vì nó liệt kê mọi hệ thống.
if (!only) {
  const all = await Promise.all(systems.map(async (s) => ({ s, SYS: await loadSys(s) })));
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const groups = {};
  for (const { s, SYS } of all) (groups[SYS.group || 'Khác'] ||= []).push({ s, SYS });
  const PREFERRED = ['Toàn hệ thống', 'Biên và danh tính', 'Lõi sản phẩm', 'Tri thức và tệp', 'Tài liệu và nội dung',
    'Mô hình và hạ tầng AI', 'Hộp cát', 'Kết nối hệ thống khách hàng', 'Quản trị và tuân thủ', 'Số liệu và báo cáo',
    'Giao diện Atrio', 'Cổng vào và hạ tầng', 'Nền tảng phiên bản 1', 'Công cụ nội bộ', 'Khác'];
  // Nhóm lạ phải rơi xuống cuối chứ không bị bỏ: lọc theo danh sách cố định từng làm mất 19 hệ thống khỏi trang chủ.
  const order = [...PREFERRED, ...Object.keys(groups).filter((g) => !PREFERRED.includes(g)).sort()];
  const sections = order.filter((g) => groups[g]).map((g) => `<section><h2>${esc(g)}</h2><div class="cards">` + groups[g].map(({ s, SYS }) =>
    `<a class="card" href="${s === 'platform' ? '../simulation-3d.html' : esc(s) + '.html'}"><b>${esc(SYS.title)}</b><span>${esc(SYS.subject)}</span><em>${esc((SYS.order || []).length)} khối · ${esc(SYS.stackLine || '')}</em></a>`).join('') + '</div></section>').join('\n');
  const listed = order.filter((g) => groups[g]).reduce((n, g) => n + groups[g].length, 0);
  if (listed !== all.length) { console.error(`Trang chủ chỉ liệt kê ${listed}/${all.length} hệ thống.`); process.exitCode = 1; }
  writeFileSync(join(outDir, 'index.html'), `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mô phỏng 3D kiến trúc botticelli</title>
<style>
:root{--bg:#0b0f14;--panel:#111822;--line:#1e2936;--text:#e6edf3;--muted:#8b98a8;--primary:#38bdf8}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:15px/1.6 system-ui,sans-serif;padding:32px 24px 64px}
.wrap{max-width:1100px;margin:0 auto}h1{font-size:26px;margin:0 0 6px}p.lead{color:var(--muted);margin:0 0 28px;max-width:70ch}
h2{font-size:15px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);margin:30px 0 12px;font-weight:600}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
a.card{display:flex;flex-direction:column;gap:4px;padding:14px 16px;border:1px solid var(--line);border-radius:10px;background:var(--panel);text-decoration:none;color:inherit}
a.card:hover{border-color:var(--primary)}a.card b{font-size:15px}a.card span{color:var(--muted);font-size:13px}a.card em{color:var(--muted);font-size:12px;font-style:normal;opacity:.75}
footer{margin-top:40px;color:var(--muted);font-size:13px;border-top:1px solid var(--line);padding-top:16px}
</style></head><body><div class="wrap">
<h1>Mô phỏng 3D kiến trúc botticelli</h1>
<p class="lead">Mỗi trang là một mô phỏng 3D chạy được trong trình duyệt: khối là thành phần, hạt là đơn vị tải đi qua. Bấm vào một khối để đọc vai trò, đầu vào, đầu ra, ví dụ và các vấn đề thường gặp. <b>Mọi con số là giả định, không phải số đo.</b></p>
${sections}
<footer>Sinh ra từ <code>docs/simulation/</code> bằng <code>node docs/simulation/build.mjs</code>. Không sửa tay các file HTML.</footer>
</div></body></html>
`);
  console.log(`OK [index] → ${join(outDir, 'index.html')} (${systems.length} hệ thống)`);
}
