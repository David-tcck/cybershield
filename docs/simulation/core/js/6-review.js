/* ======================================================================
   REVIEW THEO MODULE (lõi)
   Mỗi module có một ô ghi chú riêng trong bảng chi tiết; phần giới thiệu chung có ô riêng ở cuối bảng giới thiệu.
   Ghi chú lưu trong localStorage của trình duyệt. File HTML này không tự gọi được Claude:
   nút "Sao chép prompt" tạo sẵn một prompt chỉ rõ thư mục module được phép sửa, để dán vào một phiên Claude.
   ====================================================================== */
const REVIEW_KEY = 'cybershield-sim-review';
let REVIEWS = {};
try { REVIEWS = JSON.parse(localStorage.getItem(REVIEW_KEY) || '{}') || {}; } catch { REVIEWS = {}; }
const reviewTitle = (key) => key === 'overview' ? 'Giới thiệu chung' : INFO[key].title;
const reviewDir = (key) => `docs/simulation/modules/${MODULE_DIRS[key]}/`;

function saveReview(key, text) {
  if (text.trim()) REVIEWS[key] = text; else delete REVIEWS[key];
  try { localStorage.setItem(REVIEW_KEY, JSON.stringify(REVIEWS)); } catch { /* không lưu được thì ghi chú chỉ tồn tại trong lần mở này */ }
  markReviews(); if (typeof cloudSaveReview === 'function') cloudSaveReview(key);
}
function markReviews() {
  const n = Object.keys(REVIEWS).length;
  $('rvAll').textContent = `Review: ${n}`; $('rvAll').disabled = n === 0;
  document.querySelectorAll('#chips button').forEach((b) => b.classList.toggle('has-review', !!REVIEWS[b.dataset.key]));
}
// ---- Context của module: thư mục, các file, tham số, dữ liệu nó ghi và đọc. Dùng để hiển thị và để kèm vào prompt.
const FILE_ROLE = {
  'info.js': 'nội dung bảng chi tiết (SHORT, INFO)', 'io.js': 'đầu vào, đầu ra và ví dụ', 'scene.js': 'khối 3D và đường nối', 'model.js': 'tham số và tầng mô hình (STAGES, RESETS)',
  'ui.js': 'số liệu, màu khối, lời diễn giải (HUDS, STORIES)', 'controls.html': 'thanh trượt và công tắc (data-param)', 'stats.html': 'các dòng số liệu',
};
const RULES = [
  'Chỉ sửa trong thư mục của module. Cần sửa core/, index.html, build.mjs hoặc module khác thì dừng lại, nói rõ lý do, chờ đồng ý.',
  'Không sửa trực tiếp docs/simulation-3d.html (file sinh ra). Sửa xong chạy: node docs/simulation/build.mjs',
  'Đây là thiết kế đề xuất cho hạ tầng của Blocky (Kubernetes, Alloy, Kafka, Redis, PostgreSQL, Elasticsearch, Grafana), chưa triển khai; code hiện tại vẫn chạy in-memory. Không viết như thể đã chạy production hay đã đo được.',
  'Mọi con số sức xử lý và lưu lượng là giả định; không bịa benchmark hay sự cố. Dữ liệu ví dụ là giả lập. Không đưa secret, tên miền nội bộ hay dữ liệu thật của tenant vào file.',
  'Mọi event, bộ đếm, alert phải gắn tenant; không lưu user_email; dữ liệu của STACKIT không rời STACKIT.',
  'Nội dung và giao diện viết bằng tiếng Việt; màu dùng biến CSS để đúng ở cả giao diện sáng và tối.',
  'Không đổi tên hoặc bỏ trường của dòng chảy f mà module khác đang đọc nếu chưa hỏi.',
];
function moduleContext(key) {
  const files = (MODULE_FILES[key] || []).map((f) => `${f}${FILE_ROLE[f] ? ' — ' + FILE_ROLE[f] : f.startsWith('intro/') ? ' — một mục trong bảng giới thiệu' : ''}`);
  const params = [...document.querySelectorAll('[data-param]')].filter((el) => (MODULE_PARAMS[key] || []).includes(el.dataset.param)).map((el) => `P.${el.dataset.param} = ${P[el.dataset.param]}`);
  return { title: reviewTitle(key), dir: reviewDir(key), files, params };
}
function contextText(key) {
  const c = moduleContext(key);
  return `Module: ${c.title} (khóa: ${key})
Thư mục: ${c.dir}
File trong module:
${c.files.map((f) => '- ' + f).join('\n')}${c.params.length ? '\nTham số điều khiển của module (giá trị đang đặt): ' + c.params.join(', ') : ''}
Quy tắc:
${RULES.map((r) => '- ' + r).join('\n')}`;
}
function loadContext(key) {
  const c = moduleContext(key), esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  $('ctxBody').innerHTML = `<p>Thư mục: <code>${c.dir}</code></p><ul>${c.files.map((f) => `<li><code>${esc(f.split(' — ')[0])}</code>${f.includes(' — ') ? ' — ' + esc(f.split(' — ')[1]) : ''}</li>`).join('')}</ul>
    ${c.params.length ? `<p>Tham số điều khiển: <code>${c.params.join(', ')}</code></p>` : ''}<p class="muted">Quy tắc khi sửa:</p><ul>${RULES.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
    <p class="muted">Phần context này được kèm sẵn trong prompt khi bấm “Sao chép prompt”.</p>`;
  $('ctxMd').textContent = CONTEXT_MD;
}
const fullContext = () => ($('rvFull').checked ? `\n\n===== Toàn bộ docs/simulation/CONTEXT.md =====\n${CONTEXT_MD}` : '');
function reviewPrompt(key) {
  return `Sửa module "${reviewTitle(key)}" (khóa: ${key}) của file mô phỏng 3D CyberShield.

Context:
${contextText(key)}

Cách làm:
1. Đọc docs/simulation/CONTEXT.md nếu cần chi tiết hơn phần context ở trên.
2. Sửa theo yêu cầu bên dưới, chỉ trong ${reviewDir(key)}
3. Chạy: node docs/simulation/build.mjs — lỗi thì sửa cho tới khi qua.
4. Báo lại ngắn gọn: đã sửa file nào, kết quả build.

Yêu cầu review của tôi:
${REVIEWS[key].trim()}${fullContext()}`;
}
function allReviewsPrompt() {
  const keys = ['overview', ...ORDER].filter((k) => REVIEWS[k]);
  return `Sửa file mô phỏng 3D CyberShield theo các ghi chú review dưới đây, mỗi ghi chú thuộc một module độc lập.

Quy tắc chung:
${RULES.map((r) => '- ' + r).join('\n')}

Cách làm: sửa lần lượt từng module trong thư mục của nó, rồi chạy node docs/simulation/build.mjs và báo lại theo từng module.

${keys.map((k) => { const c = moduleContext(k); return `### ${c.title} (khóa: ${k})\nThư mục: ${c.dir}\nFile: ${c.files.map((f) => f.split(' — ')[0]).join(', ')}\nYêu cầu:\n${REVIEWS[k].trim()}`; }).join('\n\n')}${fullContext()}`;
}
async function copyText(text, statusEl) {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch {
    const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select();
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    t.remove();
  }
  statusEl.textContent = ok ? 'Đã sao chép. Dán vào phiên Claude.' : 'Trình duyệt chặn sao chép. Hãy chọn và sao chép thủ công.';
  setTimeout(() => { statusEl.textContent = ''; }, 4000);
}
// Bảng chi tiết: showInfo() gọi loadReview(key) mỗi lần mở một module.
function loadReview(key) {
  $('rvText').value = REVIEWS[key] || ''; $('rvStatus').textContent = '';
  $('rvPath').textContent = `Thư mục của module: ${reviewDir(key)}`;
  $('rvCopy').disabled = !REVIEWS[key];
}
$('rvText').addEventListener('input', (e) => { if (openKey) { saveReview(openKey, e.target.value); $('rvCopy').disabled = !REVIEWS[openKey]; } });
$('rvText').addEventListener('keydown', (e) => { if (e.key !== 'Escape') e.stopPropagation(); });      // gõ chữ không kích hoạt phím tắt
$('rvCopy').addEventListener('click', () => copyText(reviewPrompt(openKey), $('rvStatus')));
$('rvClear').addEventListener('click', () => { saveReview(openKey, ''); loadReview(openKey); });
$('rvOvText').value = REVIEWS.overview || ''; $('rvOvCopy').disabled = !REVIEWS.overview;
$('rvOvText').addEventListener('input', (e) => { saveReview('overview', e.target.value); $('rvOvCopy').disabled = !REVIEWS.overview; });
$('rvOvText').addEventListener('keydown', (e) => { if (e.key !== 'Escape') e.stopPropagation(); });
$('rvOvCopy').addEventListener('click', () => copyText(reviewPrompt('overview'), $('rvOvStatus')));
$('rvAll').addEventListener('click', () => copyText(allReviewsPrompt(), $('rvAll')).then(() => setTimeout(markReviews, 1500)));
