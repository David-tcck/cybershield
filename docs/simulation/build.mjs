#!/usr/bin/env node
// Ghép index.html + core/ + modules/ thành MỘT file docs/simulation-3d.html (không cần cài thêm gì).
//   node docs/simulation/build.mjs          → build + kiểm tra
//   node docs/simulation/build.mjs --check  → chỉ kiểm tra, không ghi file
//
// Cú pháp ghép (mỗi lệnh nằm riêng một dòng, trong chú thích JS hoặc HTML):
//   @include <đường dẫn>              chèn một file
//   @include-glob modules/*/<mẫu>     chèn file cùng tên của MỌI module, theo thứ tự tên thư mục (01-…, 02-…)
//   @include-glob modules/*/intro/*.html   chèn mọi mục giới thiệu, theo thứ tự TÊN FILE (010-…, 020-…) bất kể module
//   @module-dirs                      sinh MODULE_DIRS (khóa → thư mục), MODULE_FILES (khóa → danh sách file) và CONTEXT_MD (nội dung CONTEXT.md)
//                                     → sửa CONTEXT.md xong phải build lại thì file 3D mới hiện nội dung mới
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, '..', 'simulation-3d.html');
const checkOnly = process.argv.includes('--check');
const problems = [];

const moduleDirs = readdirSync(join(root, 'modules'), { withFileTypes: true }).filter((d) => d.isDirectory() && /^\d\d[a-z]?-[a-z]+$/.test(d.name) && !existsSync(join(root, 'modules', d.name, 'REMOVED.md'))).map((d) => d.name).sort();
const keyOf = (dir) => dir.slice(dir.indexOf('-') + 1);      // thư mục đã bỏ thì đặt file REMOVED.md bên trong, build sẽ bỏ qua
const read = (p) => readFileSync(join(root, p), 'utf8').replace(/\n$/, '');
const directive = /^\s*(?:\/\*|<!--) @(include|include-glob|module-dirs)(?: (\S+))? (?:\*\/|-->)$/;
const jsParts = [];

function glob(pattern) {
  const m = pattern.match(/^modules\/\*\/(.+)$/);
  if (!m) throw new Error(`@include-glob chỉ hỗ trợ modules/*/…: ${pattern}`);
  if (m[1].endsWith('/*.html')) {
    const sub = m[1].slice(0, -7), files = [];
    for (const d of moduleDirs) if (existsSync(join(root, 'modules', d, sub))) for (const f of readdirSync(join(root, 'modules', d, sub))) if (f.endsWith('.html') && !read(`modules/${d}/${sub}/${f}`).startsWith('<!-- removed')) files.push(`modules/${d}/${sub}/${f}`);
    return files.sort((a, b) => basename(a).localeCompare(basename(b)));
  }
  return moduleDirs.map((d) => `modules/${d}/${m[1]}`).filter((p) => existsSync(join(root, p)));
}
function expand(path, depth = 0) {
  if (depth > 5) throw new Error(`@include lồng quá sâu: ${path}`);
  return read(path).split('\n').map((line) => {
    const m = line.match(directive);
    if (!m) return line;
    if (m[1] === 'module-dirs') {
      const walk = (d, pre = '') => readdirSync(join(root, 'modules', d, pre), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).flatMap((e) => e.isDirectory() ? walk(d, pre + e.name + '/') : [pre + e.name]);
      const safe = (v) => JSON.stringify(v).replace(/</g, '\\u003c');
      return [`const MODULE_DIRS = ${safe(Object.fromEntries(moduleDirs.map((d) => [keyOf(d), d])))};`,
        `const MODULE_FILES = ${safe(Object.fromEntries(moduleDirs.map((d) => [keyOf(d), walk(d)])))};`,
        `const MODULE_PARAMS = ${safe(Object.fromEntries(moduleDirs.map((d) => [keyOf(d), existsSync(join(root, 'modules', d, 'model.js')) ? [...read(`modules/${d}/model.js`).matchAll(/Object\.assign\(P, \{([^}]*)\}\)/g)].flatMap((m) => [...m[1].matchAll(/(\w+):/g)].map((x) => x[1])) : []])))};`,
        `const CONTEXT_MD = ${safe(read('CONTEXT.md'))};`].join('\n');
    }
    const files = m[1] === 'include' ? [m[2]] : glob(m[2]);
    return files.map((f) => {
      const body = expand(f, depth + 1);
      if (f.endsWith('.js')) { jsParts.push({ file: f, body }); return `// ── ${f} ──\n${body}`; }
      return body;
    }).join('\n');
  }).join('\n');
}
const html = expand('index.html');
// expand() ghi nhận JS theo thứ tự duyệt sâu, trùng với thứ tự trong file; lấy lại phần JS thật từ HTML để kiểm tra đúng thứ được ghi ra.
const js = html.slice(html.indexOf('<script type="module">') + 22, html.lastIndexOf('</script>'));

// 1) Cú pháp JS (không chạy).
const dir = mkdtempSync(join(tmpdir(), 'cs-sim-'));
try {
  const file = join(dir, 'module.mjs');
  writeFileSync(file, js);
  execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
} catch (e) {
  console.error('LỖI CÚ PHÁP JS (tên file nguồn nằm ở dòng chú thích "// ── … ──" ngay phía trên vị trí lỗi):\n' + (e.stderr ? e.stderr.toString() : e.message));
  process.exit(1);
} finally { rmSync(dir, { recursive: true, force: true }); }

// 2) Hợp đồng giữa lõi và các module.
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) problems.push(`id="${id}" bị trùng trong HTML`);
const idSet = new Set(ids);
for (const p of jsParts) for (const m of p.body.matchAll(/\$\('([A-Za-z][\w-]*)'\)/g)) if (!idSet.has(m[1])) problems.push(`${p.file}: dùng $('${m[1]}') nhưng HTML không có id="${m[1]}"`);
const order = (js.match(/const ORDER = \[([^\]]+)\]/) || [, ''])[1].match(/'([^']+)'/g)?.map((s) => s.slice(1, -1)) ?? [];
for (const k of order) {
  const d = moduleDirs.find((x) => keyOf(x) === k);
  if (!d) { problems.push(`Thành phần "${k}" có trong ORDER nhưng không có thư mục modules/NN-${k}/`); continue; }
  const info = existsSync(join(root, 'modules', d, 'info.js')) ? read(`modules/${d}/info.js`) : '';
  if (!new RegExp(`^INFO\\.${k} = \\{`, 'm').test(info)) problems.push(`modules/${d}/info.js thiếu "INFO.${k} = {"`);
  if (!new RegExp(`^SHORT\\.${k} = '`, 'm').test(info)) problems.push(`modules/${d}/info.js thiếu "SHORT.${k} = '…'"`);
  const io = existsSync(join(root, 'modules', d, 'io.js')) ? read(`modules/${d}/io.js`) : '';
  if (!new RegExp(`^INFO\\.${k}\\.io = \\{`, 'm').test(io)) problems.push(`modules/${d}/io.js thiếu "INFO.${k}.io = {" (đầu vào, đầu ra, ví dụ)`);
  for (const f of ['in', 'out', 'examples']) if (!new RegExp(`^  ${f}: \\[\\n`, 'm').test(io)) problems.push(`modules/${d}/io.js thiếu trường "${f}"`);
  for (const f of ['title', 'tag', 'role', 'how', 'use', 'issues', 'stack', 'live']) if (!new RegExp(`\\b${f}:`).test(info)) problems.push(`modules/${d}/info.js thiếu trường "${f}"`);
}
for (const d of moduleDirs) if (!order.includes(keyOf(d)) && keyOf(d) !== 'overview') problems.push(`Thư mục modules/${d}/ không khớp khóa nào trong ORDER (core/js/1-state.js)`);
// Module không được ghi vào file của module khác: INFO./SHORT. chỉ được gán cho khóa của chính nó.
for (const p of jsParts) { const m = p.file.match(/^modules\/\d\d[a-z]?-([a-z]+)\//); if (m) for (const a of p.body.matchAll(/^(?:INFO|SHORT)\.(\w+) =/gm)) if (a[1] !== m[1]) problems.push(`${p.file}: gán nội dung cho khóa "${a[1]}" của module khác`); }
const params = new Set([...js.matchAll(/Object\.assign\(P, \{([^}]*)\}\)/g)].flatMap((m) => [...m[1].matchAll(/(\w+):/g)].map((x) => x[1])).concat([...(js.match(/const P = \{([^}]*)\}/) || [, ''])[1].matchAll(/(\w+):/g)].map((x) => x[1])));
for (const m of html.matchAll(/data-(?:param|val)="([^"]+)"/g)) if (!params.has(m[1])) problems.push(`HTML có data-param/data-val="${m[1]}" nhưng không module nào khai báo P.${m[1]}`);
for (const m of js.matchAll(/addScenario\('(\w+)', '[^']*', \{([^}]*)\}\)/g)) for (const x of m[2].matchAll(/(\w+):/g)) if (!params.has(x[1])) problems.push(`Kịch bản "${m[1]}" đặt tham số "${x[1]}" không tồn tại`);
for (const m of html.matchAll(/data-goto="([^"]+)"/g)) if (!order.includes(m[1])) problems.push(`Phần giới thiệu có data-goto="${m[1]}" nhưng không có thành phần đó trong ORDER`);
const secIds = [...html.matchAll(/<section id="([^"]+)"/g)].map((m) => m[1]);
if (problems.length) { console.error('HỢP ĐỒNG BỊ LỆCH:\n- ' + [...new Set(problems)].join('\n- ')); process.exit(1); }

const summary = `${moduleDirs.length} module, ${order.length} thành phần, ${secIds.length} mục giới thiệu, ${idSet.size} id, ${params.size} tham số`;
if (checkOnly) { console.log(`OK: cú pháp và hợp đồng hợp lệ (${summary}). Không ghi file.`); process.exit(0); }
writeFileSync(out, html + '\n');
console.log(`OK: đã ghi ${out} (${(html.length / 1024).toFixed(0)} KB, ${html.split('\n').length} dòng; ${summary}).`);
