/* ======================================================================
   3c. ẨN / HIỆN TÙY CHỈNH — bảng, lớp hiển thị 3D, từng mục trong bảng
   Lựa chọn được nhớ lại cho lần mở sau (localStorage, nếu trình duyệt cho phép).
   ====================================================================== */
const VIEW = { controls: true, stats: true, story: true, labels: true, particles: true, grid: true, running: true, closed: [] };
const KEY = `sim3d-view-${SYS.key}`;
try { Object.assign(VIEW, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* không lưu được thì dùng mặc định */ }
VIEW.running = true;      // luôn bắt đầu ở trạng thái chạy
const saveView = () => { try { localStorage.setItem(KEY, JSON.stringify(VIEW)); } catch { /* bỏ qua */ } };
function applyView() {
  for (const k of ['controls', 'stats', 'story']) document.body.classList.toggle('no-' + k, !VIEW[k]);
  scene.traverse((o) => { if (o.isSprite) o.visible = VIEW.labels; });
  pMesh.visible = VIEW.particles; grid.visible = VIEW.grid;
  document.querySelectorAll('[data-toggle]').forEach((b) => {
    const k = b.dataset.toggle; b.setAttribute('aria-pressed', String(!!VIEW[k]));
    if (k === 'running') b.textContent = VIEW.running ? 'Đang chạy' : 'Đã tạm dừng';
  });
  const allHidden = !VIEW.controls && !VIEW.stats && !VIEW.story;
  $('hideAll').textContent = allHidden ? 'Hiện tất cả bảng' : 'Ẩn tất cả bảng';
  saveView();
}
function toggleView(k) { VIEW[k] = !VIEW[k]; applyView(); }
function toggleAll() {
  const show = !VIEW.controls && !VIEW.stats && !VIEW.story;
  VIEW.controls = VIEW.stats = VIEW.story = show;
  if (!show) hideInfo();
  applyView();
}
document.querySelectorAll('[data-toggle]').forEach((b) => b.addEventListener('click', () => toggleView(b.dataset.toggle)));
$('hideAll').addEventListener('click', toggleAll);
addEventListener('keydown', (e) => {
  if (e.target.matches('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey || $('intro').classList.contains('open')) return;
  const map = { 1: 'controls', 2: 'stats', 3: 'story', 4: 'labels', 5: 'particles', 6: 'grid' };
  if (map[e.key]) toggleView(map[e.key]);
  else if (e.key === ' ' && !e.target.matches('button')) { e.preventDefault(); toggleView('running'); }
  else if (e.key === 'h' || e.key === 'H') toggleAll();
});
/* ---------- Giao diện sáng / tối ---------- */
function applyTheme(name) {
  theme = name === 'light' ? 'light' : 'dark';
  const t = THEME[theme];
  document.body.classList.toggle('light', theme === 'light');
  scene.background.setHex(t.bg); scene.fog.color.setHex(t.bg);
  scene.remove(grid); grid.geometry.dispose();
  grid = new THREE.GridHelper(220, 44, t.grid1, t.grid2); grid.position.y = -6; grid.visible = VIEW.grid; scene.add(grid);
  for (const hook of THEME_HOOKS) hook(t);
  scene.traverse((o) => { if (o.isSprite && o.userData.text) drawLabel(o); });
  $('themeBtn').textContent = theme === 'light' ? 'Giao diện: Sáng' : 'Giao diện: Tối';
  $('themeBtn').setAttribute('aria-label', 'Đổi giao diện, hiện tại ' + (theme === 'light' ? 'sáng' : 'tối'));
  VIEW.theme = theme; saveView();
}
// Các bảng luôn nằm dưới thanh công cụ, kể cả khi thanh công cụ xuống dòng trên màn hình hẹp
new ResizeObserver(() => document.documentElement.style.setProperty('--top', ($('bar').offsetHeight + 24) + 'px')).observe($('bar'));
$('themeBtn').addEventListener('click', () => applyTheme(theme === 'light' ? 'dark' : 'light'));
addEventListener('keydown', (e) => {
  if ((e.key === 't' || e.key === 'T') && !e.target.matches('input, textarea, select') && !e.ctrlKey && !e.metaKey && !e.altKey) applyTheme(theme === 'light' ? 'dark' : 'light');
});
// Thu gọn từng mục: bấm vào tiêu đề (h2). Dùng cho bảng Điều khiển, Chỉ số, bảng chi tiết module và bảng giới thiệu.
// id phải ổn định để trạng thái đóng/mở được nhớ lại (lưu trong VIEW.closed).
function collapsible(h, id) {
  if (h.classList.contains('sec')) return;
  const body = [];
  for (let n = h.nextElementSibling; n && n.tagName !== 'H2'; n = n.nextElementSibling) body.push(n);
  h.classList.add('sec'); h.tabIndex = 0; h.setAttribute('role', 'button'); h.dataset.sec = id;
  const set = (closed) => { h.classList.toggle('closed', closed); h.setAttribute('aria-expanded', String(!closed)); body.forEach((n) => n.classList.toggle('sec-hidden', closed)); };
  h.setClosed = (closed) => { set(closed); VIEW.closed = VIEW.closed.filter((x) => x !== id); if (closed) VIEW.closed.push(id); saveView(); };
  const flip = () => h.setClosed(!h.classList.contains('closed'));
  h.addEventListener('click', flip);
  h.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); flip(); } });
  set(VIEW.closed.includes(id));
}
document.querySelectorAll('#controls h2, #stats h2').forEach((h, i) => collapsible(h, 's' + i));
// Bảng chi tiết: các mục cố định (Context, Review) gắn một lần; các mục nội dung gắn lại mỗi lần mở module (xem showInfo).
// Trạng thái đóng/mở dùng chung cho mọi module: thu gọn "Use case" ở một module thì module khác cũng thu gọn.
document.querySelectorAll('#detail section > h2[data-sec]').forEach((h) => collapsible(h, h.dataset.sec));
function detailSections() { document.querySelectorAll('#dBody h2[data-sec]').forEach((h) => collapsible(h, h.dataset.sec)); }
$('dFold').addEventListener('click', () => {
  const hs = [...document.querySelectorAll('#detail h2.sec')], close = hs.some((h) => !h.classList.contains('closed'));
  hs.forEach((h) => h.setClosed(close)); foldLabel();
});
function foldLabel() { $('dFold').textContent = [...document.querySelectorAll('#detail h2.sec')].some((h) => !h.classList.contains('closed')) ? 'Thu gọn tất cả' : 'Mở tất cả'; }
$('detail').addEventListener('click', (e) => { if (e.target.closest('h2.sec')) foldLabel(); });
document.querySelectorAll('#introText section > h2').forEach((h) => collapsible(h, 'i:' + h.parentElement.id));



// Kéo mép trái bảng chi tiết để đổi chiều rộng (ô review rộng theo). Bấm đúp: về mặc định. Phím ← →: mỗi lần 24px.
const DW_DEFAULT = 410, dwMax = () => Math.max(320, Math.min(1100, innerWidth - 340));
function setDetailWidth(w, save = true) {
  w = Math.round(Math.max(320, Math.min(dwMax(), w)));
  document.documentElement.style.setProperty('--dw', w + 'px'); $('dGrip').setAttribute('aria-valuenow', w);
  if (save) { VIEW.detailW = w; saveView(); }
}
if (Number.isFinite(VIEW.detailW)) setDetailWidth(VIEW.detailW, false);
$('dGrip').addEventListener('pointerdown', (e) => {
  e.preventDefault(); $('dGrip').setPointerCapture(e.pointerId); $('dGrip').classList.add('drag'); document.body.classList.add('resizing');
  const move = (ev) => setDetailWidth(innerWidth - ev.clientX - 12 - 5, false);
  const up = () => { $('dGrip').removeEventListener('pointermove', move); $('dGrip').classList.remove('drag'); document.body.classList.remove('resizing'); setDetailWidth($('detail').offsetWidth); };
  $('dGrip').addEventListener('pointermove', move); $('dGrip').addEventListener('pointerup', up, { once: true }); $('dGrip').addEventListener('pointercancel', up, { once: true });
});
$('dGrip').addEventListener('dblclick', () => setDetailWidth(DW_DEFAULT));
$('dGrip').addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault(); e.stopPropagation(); setDetailWidth($('detail').offsetWidth + (e.key === 'ArrowLeft' ? 24 : -24));
});
addEventListener('resize', () => { if ($('detail').offsetWidth > dwMax()) setDetailWidth(dwMax(), false); });
