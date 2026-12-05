#!/usr/bin/env node
// Sinh một thư mục systems/<khóa>/ đầy đủ từ một bản mô tả gọn trong specs/<khóa>.mjs.
//   node docs/simulation/gen.mjs            → sinh lại mọi spec
//   node docs/simulation/gen.mjs access     → chỉ một spec
// Sinh ra file nguồn, KHÔNG sinh ra HTML: sau khi sinh phải chạy build.mjs.
// Viết nội dung trong specs/, đừng sửa tay file trong systems/<khóa>/ do file này sinh ra.
import { writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const q = (s) => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'";
const list = (xs) => '[' + xs.map(q).join(', ') + ']';
const pad = (n) => String(n).padStart(2, '0');

function genModule(dir, m, i) {
  mkdirSync(dir, { recursive: true });
  const k = m.key;
  writeFileSync(join(dir, 'info.js'), `SHORT.${k} = ${q(m.short)};
INFO.${k} = {
  title: ${q(m.title)},
  tag: ${q(m.tag)},
  role: ${q(m.role)},
  how: [
${m.how.map((x) => '    ' + q(x) + ',').join('\n')}
  ],
  use: [
${m.use.map((x) => '    ' + q(x) + ',').join('\n')}
  ],
  issues: [
${m.issues.map(([a, b, c]) => `    [${q(a)}, ${q(b)}, ${q(c)}],`).join('\n')}
  ],
  stack: ${q(m.stack)},
  live: (r) => ${m.live},
};
`);
  writeFileSync(join(dir, 'io.js'), `INFO.${k}.io = {
  in: [
${m.io.in.map(([a, b]) => `    [${q(a)}, ${q(b)}],`).join('\n')}
  ],
  out: [
${m.io.out.map(([a, b]) => `    [${q(a)}, ${q(b)}],`).join('\n')}
  ],
  examples: [
${m.io.examples.map((x) => `    { title: ${q(x.title)}, in: ${q(x.in)}, out: ${q(x.out)} },`).join('\n')}
  ],
};
`);
  const b = m.box;
  writeFileSync(join(dir, 'scene.js'), `${m.sceneNote ? '// ' + m.sceneNote + '\n' : ''}const m_${k.replace(/-/g, '_')} = box(${q(k)}, ${q(b.name)}, ${q(b.sub)}, X.${b.x}, ${b.y ?? 0}, ${b.z ?? 0}, ${b.w}, ${b.h}, ${b.d}, 0x${b.color});
${(m.links || []).map((l) => `link(v(X.${l[0]}, 0, ${l[2] ?? 0}), v(X.${l[1]}, 0, ${l[3] ?? 0}));`).join('\n')}
${m.sceneExtra || ''}`.replace(/\n+$/, '\n'));
  if (m.model) writeFileSync(join(dir, 'model.js'), m.model.trim() + '\n');
  if (m.ui) writeFileSync(join(dir, 'ui.js'), m.ui.trim() + '\n');
  if (m.controls) writeFileSync(join(dir, 'controls.html'), m.controls.trim() + '\n');
  if (m.stats) writeFileSync(join(dir, 'stats.html'), m.stats.trim() + '\n');
}

export async function generate(spec) {
  const dir = join(root, 'systems', spec.key);
  if (existsSync(dir)) for (const e of readdirSync(dir)) rmSync(join(dir, e), { recursive: true, force: true });
  mkdirSync(join(dir, 'modules'), { recursive: true });

  const order = spec.modules.map((m) => m.key);
  const xs = {};
  spec.modules.forEach((m) => { xs[m.box.x] = m.box.xv; });
  Object.assign(xs, spec.extraX || {});

  writeFileSync(join(dir, 'system.js'), `/* ======================================================================
   HỆ THỐNG: ${spec.title}
   File do docs/simulation/gen.mjs sinh ra từ docs/simulation/specs/${spec.key}.mjs. Sửa ở spec, đừng sửa ở đây.

   MỌI CON SỐ LÀ GIẢ ĐỊNH, KHÔNG PHẢI SỐ ĐO.
   ====================================================================== */
const SYS = {
  key: ${q(spec.key)},
  group: ${q(spec.group)},
  title: ${q(spec.title)},
  subject: ${q(spec.subject)},
  stackLine: ${q(spec.stackLine)},
  introTitle: ${q(spec.introTitle || spec.title)},
  statusNote: ${q(spec.statusNote)},
  order: ${list(order)},
  params: { rps: ${spec.load.rps}${Object.entries(spec.params || {}).map(([a, b]) => `, ${a}: ${b}`).join('')} },
  rpsMax: ${spec.load.max || 20000},
  camera: { pos: [${(spec.camera?.pos || [-6, 92, 168]).join(', ')}], target: [${(spec.camera?.target || [-6, 2, 0]).join(', ')}] },
  x: { ${Object.entries(xs).map(([a, b]) => `${a}: ${b}`).join(', ')} },
  lanes: ${spec.lanes || 'null'},
  flow: () => (${JSON.stringify(spec.flowFields || {})}),
  scaleText: (r) => ${spec.scaleText},
  defaultStory: (r) => ${spec.defaultStory},
  text: {
    LEAD: ${q(spec.lead)},
    LOAD_TITLE: ${q(spec.load.title)},
    LOAD_LABEL: ${q(spec.load.label)},
    STATS_TITLE: ${q(spec.statsTitle)},
    IN_LABEL: ${q(spec.load.inLabel)},
    INTRO_SUB: ${q(spec.introSub)},
    LEGEND: ${q(spec.legend)},
  },
  rules: [
${spec.rules.map((r) => '    ' + q(r) + ',').join('\n')}
  ],
};
${spec.systemExtra || ''}`);

  writeFileSync(join(dir, 'scene.js'), spec.spawn.trim() + '\n');
  writeFileSync(join(dir, 'scenarios.js'), `/* Kịch bản của hệ thống này. Mỗi kịch bản chỉ ghi tham số khác mặc định.
   MỌI CON SỐ LÀ GIẢ ĐỊNH, chọn sao cho mỗi kịch bản làm nổi đúng MỘT nút thắt. */
const SCENARIO_BASE = { ...P };
${spec.scenarios.map((s) => `addScenario(${q(s[0])}, ${q(s[1])}, ${JSON.stringify(s[2]).replace(/"(\w+)":/g, '$1: ').replace(/,/g, ', ')});`).join('\n')}
`);
  if (spec.controls) writeFileSync(join(dir, 'controls.html'), spec.controls.trim() + '\n');
  if (spec.stats) writeFileSync(join(dir, 'stats.html'), spec.stats.trim() + '\n');
  writeFileSync(join(dir, 'CONTEXT.md'), spec.context.trim() + '\n');

  spec.modules.forEach((m, i) => genModule(join(dir, 'modules', `${pad(i + 1)}-${m.key}`), m, i));
  // Mục giới thiệu nằm trong modules/00-overview/intro/
  const introDir = join(dir, 'modules', '00-overview', 'intro');
  mkdirSync(introDir, { recursive: true });
  spec.intro.forEach(([id, title, body], i) =>
    writeFileSync(join(introDir, `${String((i + 1) * 10).padStart(3, '0')}-${id}.html`),
      `        <section id="sec-${id}">\n          <h2>${title}</h2>\n${body.trim().split('\n').map((l) => '          ' + l.trim()).join('\n')}\n        </section>\n`));
  return { key: spec.key, modules: spec.modules.length, intro: spec.intro.length };
}

const want = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const specs = readdirSync(join(root, 'specs')).filter((f) => f.endsWith('.mjs')).map((f) => f.replace(/\.mjs$/, '')).sort();
const targets = want.length ? specs.filter((s) => want.includes(s)) : specs;
if (!targets.length) { console.error(`Không có spec nào khớp. Có: ${specs.join(', ') || '(trống)'}`); process.exit(1); }
for (const t of targets) {
  const spec = (await import(pathToFileURL(join(root, 'specs', t + '.mjs')).href)).default;
  if (spec.key !== t) { console.error(`specs/${t}.mjs có key "${spec.key}" không khớp tên file`); process.exit(1); }
  const r = await generate(spec);
  console.log(`sinh systems/${r.key}/ (${r.modules} module, ${r.intro} mục giới thiệu)`);
}
