/* ======================================================================
   GIAO DIỆN — KIT: nút kịch bản, thanh trượt, ghép số liệu và lời diễn giải của các khối.
   Thanh trượt và công tắc KHÔNG cần viết JS: chỉ cần HTML có thuộc tính data-param ghi tên tham số trong P.
     <b data-val="pods"></b>                          hiển thị giá trị (thêm data-unit="%" nếu cần đơn vị)
     <input type="range" data-param="pods" …>         đổi P.pods
     <input type="checkbox" data-param="auto">        đổi P.auto
     thêm thuộc tính data-rebuild nếu đổi tham số này phải dựng lại các làn
   Phần riêng của hệ thống: SYS.rpsMax, SYS.scaleText(), SYS.defaultStory(), SYS.statusNote.
   ====================================================================== */
const RPS_DECADES = Math.log10((SYS.rpsMax || 50000) / 10);
const rpsFromSlider = (s) => Math.round(Math.pow(10, 1 + (s / 1000) * RPS_DECADES));
const sliderFromRps = (e) => Math.round((Math.log10(Math.max(10, e)) - 1) / RPS_DECADES * 1000);
let activePreset = '', viewReady = false;

function syncInputs() {
  $('rps').value = sliderFromRps(P.rps); $('vRps').textContent = fmt(P.rps);
  document.querySelectorAll('[data-param]').forEach((el) => { if (el.type === 'checkbox') el.checked = !!P[el.dataset.param]; else el.value = P[el.dataset.param]; });
  document.querySelectorAll('[data-val]').forEach((el) => { el.textContent = nf.format(P[el.dataset.val]) + (el.dataset.unit || ''); });
  document.querySelectorAll('[data-preset]').forEach((b) => b.classList.toggle('active', b.dataset.preset === activePreset));
}
function rebuild() { resetState(); buildLanes(); if (viewReady) applyView(); }
function apply(key) {
  const sc = SCENARIOS.find((x) => x.key === key); if (!sc) return;
  Object.assign(P, SCENARIO_BASE, sc.values); activePreset = key;
  rebuild(); syncInputs();
}
SCENARIOS.forEach((sc, i) => {
  const b = document.createElement('button'); b.dataset.preset = sc.key; b.textContent = `${i + 1}. ${sc.label}`;
  b.addEventListener('click', () => apply(sc.key)); $('scenarios').append(b);
});
$('rps').addEventListener('input', (e) => { P.rps = rpsFromSlider(+e.target.value); activePreset = ''; syncInputs(); });
document.querySelectorAll('[data-param]').forEach((el) => el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', () => {
  P[el.dataset.param] = el.type === 'checkbox' ? el.checked : +el.value; activePreset = '';
  if (el.dataset.rebuild !== undefined) rebuild();
  syncInputs();
}));
$('reset').addEventListener('click', resetState);

function story() {
  const main = [], notes = [];
  for (const fn of STORIES) for (const item of fn(S.r) || []) (item.level === 'note' ? notes : main).push(item.html);
  if (!main.length) main.push(SYS.defaultStory(S.r));
  notes.push(`<p class="muted">${SYS.statusNote}</p>`);
  $('storyText').innerHTML = main.concat(notes).join('');
}
function hud() {
  const r = S.r;
  $('sIn').textContent = fmt(r.inn);
  $('sServed').textContent = fmt(r.served);
  $('sFail').textContent = fmt(r.failed + r.blocked + (r.unauth || 0)); cls($('sFail'), (r.failed + r.blocked) > 1 ? 'bad' : '');
  $('sWait').textContent = fmtWait(r.wait); cls($('sWait'), r.wait > 1 ? 'bad' : r.wait > 0.2 ? 'warn' : '');
  $('tServed').textContent = fmt(S.tot.served); $('tFail').textContent = fmt(S.tot.failed + S.tot.blocked);
  const llmCell = opt('tLlm'); if (llmCell) llmCell.textContent = fmt(S.tot.llm);
  for (const fn of HUDS) fn(r);
  $('scale').textContent = SYS.scaleText(r);
}
const spawnRate = () => Math.min(420, Math.max(12, Math.sqrt(P.rps) * 6));       // hạt/giây hiển thị
