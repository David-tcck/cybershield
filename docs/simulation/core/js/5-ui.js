/* ======================================================================
   GIAO DIỆN — LÕI: nút kịch bản, thanh trượt, ghép số liệu và lời diễn giải của các khối
   Thanh trượt và công tắc KHÔNG cần viết JS: chỉ cần HTML có thuộc tính data-param ghi tên tham số trong P.
     <b data-val="cons"></b>                          hiển thị giá trị (thêm data-unit="%" nếu cần đơn vị)
     <input type="range" data-param="cons" …>         đổi P.cons
     <input type="checkbox" data-param="auto">        đổi P.auto
     thêm thuộc tính data-rebuild nếu đổi tham số này phải dựng lại các làn partition
   ====================================================================== */
const epsFromSlider = (s) => Math.round(Math.pow(10, 2 + (s / 1000) * 4.7) / 100) * 100;      // 100 → 5 triệu, thang log
const sliderFromEps = (e) => Math.round((Math.log10(e) - 2) / 4.7 * 1000);
let activePreset = '', viewReady = false;

function syncInputs() {
  $('eps').value = sliderFromEps(P.eps); $('vEps').textContent = fmt(P.eps);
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
$('eps').addEventListener('input', (e) => { P.eps = epsFromSlider(+e.target.value); activePreset = ''; syncInputs(); });
document.querySelectorAll('[data-param]').forEach((el) => el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', () => {
  P[el.dataset.param] = el.type === 'checkbox' ? el.checked : +el.value; activePreset = '';
  if (el.dataset.rebuild !== undefined) rebuild();
  syncInputs();
}));
$('reset').addEventListener('click', resetState);

function story() {
  const main = [], notes = [];
  for (const fn of STORIES) for (const item of fn(S.r) || []) (item.level === 'note' ? notes : main).push(item.html);
  if (!main.length) main.push(`<p><b class="ok">Hệ thống theo kịp tải.</b> ${fmt(S.r.inn)} dòng log/giây từ ${nf.format(P.sources)} tenant; Alloy rẽ ${P.keep}% (${fmt(S.r.kept)}/giây) sang Kafka, phần còn lại chỉ vào Loki như cũ. ${Math.min(P.cons, P.parts)} worker đọc ${P.parts} partition, ghi Elasticsearch và đánh giá rule. Độ trễ phát hiện: ${fmtWait(S.r.wait)}.</p>`);
  $('storyText').innerHTML = main.concat(notes).join('');
}
function hud() {
  const r = S.r;
  $('sIn').textContent = fmt(r.inn);
  $('sDrop').textContent = fmt(r.drop); cls($('sDrop'), r.drop > 1 ? 'bad' : '');
  $('sProc').textContent = fmt(r.proc);
  $('tProc').textContent = fmt(S.tot.proc); $('tDrop').textContent = fmt(S.tot.drop);
  for (const fn of HUDS) fn(r);
  $('scale').textContent = `Mỗi hạt ≈ ${fmt(Math.max(1, P.eps / spawnRate()))} dòng log. ${P.parts > MAX_LANES ? `Vẽ ${MAX_LANES} làn đại diện cho ${P.parts} partition.` : ''}`;
}
const spawnRate = () => Math.min(420, Math.max(12, Math.sqrt(P.eps) * 0.9));       // hạt/giây hiển thị
