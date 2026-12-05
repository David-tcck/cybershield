/* ======================================================================
   SỬA TRỰC TIẾP BẰNG CLAUDE (lõi) — chỉ hoạt động khi trang được mở trong Claude (artifact).
   Mở file HTML trên máy thì window.claude không tồn tại: mọi thứ ở đây tự ẩn, cách "Sao chép prompt" vẫn dùng được.

   Ba việc:
   1. Ghi chú review lưu vào kho dữ liệu của trang (db: reviews/<khóa>) để phiên Claude đọc được mà không cần dán.
   2. Nút "Sửa ngay bằng Claude": gửi nội dung chữ hiện tại của module + ghi chú cho Claude, nhận đề xuất,
      người dùng xem rồi bấm "Áp dụng". Bản đã áp dụng lưu ở db: content/<khóa> và đè lên nội dung gốc khi trang mở.
   3. Yêu cầu vượt ngoài phần chữ (khối 3D, mô hình, thanh điều khiển, phần giới thiệu) không sửa tại trang được:
      ghi chú vẫn nằm trong db, phiên Claude sẽ sửa file nguồn rồi xuất bản lại.

   Câu trả lời của Claude và dữ liệu trong db luôn được coi là CHỮ THƯỜNG: escape toàn bộ, chỉ `…` được hiển thị thành <code>.
   ====================================================================== */
const TEXT_FIELDS = ['title', 'tag', 'role', 'stack'], LIST_FIELDS = ['how', 'use'];
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const toPlain = (html) => String(html).replace(/<code>(.*?)<\/code>/g, '`$1`').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const toHtml = (plain) => esc(plain).replace(/`([^`\n]+)`/g, '<code>$1</code>');
const snapshotOf = (key) => ({ short: SHORT[key], ...Object.fromEntries(TEXT_FIELDS.map((f) => [f, INFO[key][f]])), ...Object.fromEntries(LIST_FIELDS.map((f) => [f, [...INFO[key][f]]])), issues: INFO[key].issues.map((x) => [...x]) });
const ORIGINAL = Object.fromEntries(ORDER.map((k) => [k, snapshotOf(k)]));      // nội dung gốc (HTML tin cậy, do build sinh ra)
const plainOf = (key) => { const c = snapshotOf(key), p = (v) => toPlain(v); return { short: p(c.short), title: p(c.title), tag: p(c.tag), role: p(c.role), how: c.how.map(p), use: c.use.map(p), issues: c.issues.map((x) => ({ name: p(x[0]), cause: p(x[1]), fix: p(x[2]) })), stack: p(c.stack) }; };

const canon = (c) => JSON.stringify(['short', 'title', 'tag', 'role', 'how', 'use', 'issues', 'stack'].map((f) => c[f]));
// Kiểm tra hình dạng dữ liệu (từ Claude hoặc từ db) trước khi dùng. Trả về bản sạch hoặc null.
function cleanContent(v) {
  const str = (x, max) => typeof x === 'string' && x.trim() && x.length <= max ? x.trim() : null;
  if (!v || typeof v !== 'object') return null;
  const out = { short: str(v.short, 40), title: str(v.title, 120), tag: str(v.tag, 120), role: str(v.role, 1500), stack: str(v.stack, 800) };
  for (const f of LIST_FIELDS) out[f] = Array.isArray(v[f]) && v[f].length && v[f].length <= 12 && v[f].every((x) => str(x, 600)) ? v[f].map((x) => x.trim()) : null;
  out.issues = Array.isArray(v.issues) && v.issues.length && v.issues.length <= 12 && v.issues.every((x) => x && str(x.name, 120) && str(x.cause, 600) && str(x.fix, 800)) ? v.issues.map((x) => ({ name: x.name.trim(), cause: x.cause.trim(), fix: x.fix.trim() })) : null;
  return Object.values(out).every((x) => x !== null) ? out : null;
}
function applyContent(key, c) {      // c: bản chữ thường đã qua cleanContent, hoặc null để trả về nội dung gốc
  const src = c ? { short: esc(c.short), title: c.title, tag: c.tag, role: toHtml(c.role), stack: toHtml(c.stack), how: c.how.map(toHtml), use: c.use.map(toHtml), issues: c.issues.map((x) => [esc(x.name), toHtml(x.cause), toHtml(x.fix)]) } : ORIGINAL[key];
  SHORT[key] = c ? c.short : ORIGINAL[key].short;       // SHORT, title, tag được gán bằng textContent nên giữ chữ thường
  Object.assign(INFO[key], { title: src.title, tag: src.tag, role: src.role, stack: src.stack, how: src.how, use: src.use, issues: src.issues });
  const chip = document.querySelector(`#chips button[data-key="${key}"]`); if (chip) chip.textContent = SHORT[key];
  if (openKey === key) { const top = $('detail').scrollTop; showInfo(key); $('detail').scrollTop = top; }
}

const CLOUD = { db: null, sample: null, edited: new Set(), timers: {}, busy: {}, ctl: null, proposal: null };
const cloudNote = (el, text) => { el.textContent = text; el.hidden = !text; };

// ---- 1. Ghi chú review ↔ db
function cloudSaveReview(key) {
  if (!CLOUD.db) return;
  clearTimeout(CLOUD.timers[key]);
  CLOUD.timers[key] = setTimeout(async () => {
    CLOUD.timers[key] = null;
    if (CLOUD.busy[key]) { cloudSaveReview(key); return; }           // mỗi lúc chỉ một lượt ghi cho một tài liệu
    CLOUD.busy[key] = true;
    try {
      const ref = CLOUD.db.doc('reviews/' + key);
      if (REVIEWS[key]) await ref.set({ key, module: reviewTitle(key), dir: reviewDir(key), text: REVIEWS[key], status: 'open', updatedAt: new Date().toISOString() });
      else await ref.delete();
      if ((openKey === key || key === 'overview') && REVIEWS[key] && !CLOUD.ctl && !CLOUD.proposal) cloudNote(key === 'overview' ? $('rvOvCloud') : $('rvCloud'), 'Ghi chú đã lưu vào trang. Phiên Claude đọc được, không cần dán.');
    } catch (e) {
      if (openKey === key) cloudNote($('rvCloud'), e && e.code === 'quota_exceeded' ? 'Kho dữ liệu của trang đã đầy; ghi chú chỉ lưu trong trình duyệt này.' : 'Chưa lưu được ghi chú vào trang; ghi chú vẫn nằm trong trình duyệt này.');
    } finally { CLOUD.busy[key] = false; }
  }, 900);
}

// ---- 2. Sửa ngay bằng Claude
function fixPrompt(key) {
  return `Bạn đang sửa NỘI DUNG CHỮ của một module trong trang mô phỏng 3D của dự án CyberShield (giám sát bảo mật và phát hiện tấn công cho Blocky). Người dùng đã review module này và ghi yêu cầu sửa.

Quy tắc bắt buộc:
- Viết bằng tiếng Việt, ngắn gọn, đúng kỹ thuật.
- Đây là THIẾT KẾ ĐỀ XUẤT cho một dự án nội bộ của Blocky (nền tảng chatbot doanh nghiệp nhiều tenant): log của các dịch vụ đi qua Alloy, rẽ sang Kafka, worker Go chuẩn hóa và phát hiện tấn công, dùng Redis và PostgreSQL (có pgvector), xem trên Grafana; chạy trên Kubernetes. Chưa triển khai. Không viết như thể đang chạy production hay đã đo được. Con số là giả định. Không bịa benchmark, sự cố thật, tên miền nội bộ.
- Mọi event, bộ đếm và alert gắn tenant; không lưu user_email.
- Chỉ sửa những gì yêu cầu nói tới; giữ nguyên phần còn lại, kể cả thứ tự.
- Chữ thường, không HTML, không Markdown. Riêng tên kỹ thuật (topic, lệnh, trường) có thể đặt giữa hai dấu \` để hiện dạng mã.
- Bạn chỉ sửa được các trường chữ bên dưới. Nếu yêu cầu đòi sửa thứ khác (khối 3D, màu, vị trí, mô hình tính toán, thanh điều khiển, số liệu, phần giới thiệu dự án), hoặc yêu cầu không rõ, hãy trả về {"cannot": "lý do ngắn gọn bằng tiếng Việt"}.

Module: ${reviewTitle(key)} (khóa: ${key})

Nội dung hiện tại (JSON):
${JSON.stringify(plainOf(key), null, 1)}

Yêu cầu review của người dùng:
${REVIEWS[key].trim()}

Trả về DUY NHẤT một đối tượng JSON, không kèm lời giải thích, theo đúng dạng:
{"summary": "một câu nói đã đổi gì", "content": {"short": "tên ngắn trên nút, tối đa 30 ký tự", "title": "…", "tag": "…", "role": "…", "how": ["…"], "use": ["…"], "issues": [{"name": "…", "cause": "…", "fix": "…"}], "stack": "…"}}
hoặc {"cannot": "…"}.`;
}
function showProposal(key, summary, c) {
  const cur = plainOf(key), same = (a, b) => JSON.stringify(a) === JSON.stringify(b), parts = [];
  const names = { short: 'Tên ngắn', title: 'Tiêu đề', tag: 'Nhãn', role: 'Vai trò', how: 'Hoạt động thế nào', use: 'Use case hay gặp', issues: 'Vấn đề và cách giải quyết', stack: 'Công nghệ và triển khai' };
  for (const f of Object.keys(names)) {
    if (same(cur[f], c[f])) continue;
    const body = f === 'issues' ? '<ul>' + c.issues.map((x) => `<li><b>${esc(x.name)}</b> — ${toHtml(x.cause)} <em>Cách xử lý:</em> ${toHtml(x.fix)}</li>`).join('') + '</ul>'
      : Array.isArray(c[f]) ? '<ul>' + c[f].map((x) => `<li>${toHtml(x)}</li>`).join('') + '</ul>' : `<p>${toHtml(c[f])}</p>`;
    parts.push(`<h4>${names[f]}</h4>${body}`);
  }
  if (!parts.length) { cloudNote($('rvCloud'), 'Claude không đổi gì so với nội dung hiện tại. Hãy ghi yêu cầu cụ thể hơn.'); return; }
  CLOUD.proposal = { key, content: c };
  $('rvPropNote').textContent = (summary ? summary + ' ' : '') + 'Dưới đây là các mục thay đổi; mục không liệt kê được giữ nguyên.';
  $('rvPropBody').innerHTML = parts.join('');
  $('rvProposal').hidden = false; $('rvProposal').scrollIntoView({ block: 'nearest' });
}
function hideProposal() { CLOUD.proposal = null; $('rvProposal').hidden = true; $('rvPropBody').innerHTML = ''; }
const SAMPLE_COPY = {
  not_granted: 'Bạn chưa cho phép trang này dùng Claude, nên không sửa trực tiếp được.', sampling_disabled: 'Tài khoản này không dùng được Claude trong trang.',
  rate_limited: 'Đang bị giới hạn lượt gọi. Thử lại sau ít phút.', session_expired: 'Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.',
  refused: 'Claude từ chối yêu cầu này. Hãy viết lại ghi chú.', invalid_json: 'Claude trả lời sai định dạng. Bấm lại để thử lần nữa.', prompt_too_large: 'Ghi chú quá dài. Hãy rút gọn.',
};
async function fixNow() {
  const key = openKey; if (!key || !REVIEWS[key] || !CLOUD.sample) return;
  hideProposal(); CLOUD.ctl = new AbortController();
  $('rvFix').disabled = true; $('rvStop').hidden = false; cloudNote($('rvCloud'), 'Claude đang đọc ghi chú và soạn lại nội dung…');
  try {
    const res = await CLOUD.sample.json(fixPrompt(key), { signal: CLOUD.ctl.signal, cache: false, onText: ({ text }) => cloudNote($('rvCloud'), `Claude đang soạn… (${text.length} ký tự)`) });
    if (openKey !== key) return;      // người dùng đã chuyển sang module khác
    if (res && typeof res.cannot === 'string') { cloudNote($('rvCloud'), `Không sửa tại trang được: ${res.cannot} Ghi chú vẫn được lưu; trong cuộc trò chuyện với Claude chỉ cần nhắn “xử lý review” để sửa vào file nguồn.`); return; }
    const c = cleanContent(res && res.content);
    if (!c) { cloudNote($('rvCloud'), 'Đề xuất của Claude thiếu trường hoặc quá dài nên không dùng được. Bấm lại để thử lần nữa.'); return; }
    cloudNote($('rvCloud'), ''); showProposal(key, typeof res.summary === 'string' ? res.summary.slice(0, 300) : '', c);
  } catch (e) {
    const code = e && e.code;
    if (code === 'cancelled') cloudNote($('rvCloud'), 'Đã dừng.');
    else cloudNote($('rvCloud'), SAMPLE_COPY[code] || 'Không gọi được Claude lúc này. Thử lại sau.');
    if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(code)) { CLOUD.sample = null; $('rvFix').hidden = true; }
  } finally { $('rvFix').disabled = false; $('rvStop').hidden = true; CLOUD.ctl = null; }
}
async function applyProposal() {
  const p = CLOUD.proposal; if (!p) return;
  $('rvApply').disabled = true;
  try {
    if (CLOUD.db) await CLOUD.db.doc('content/' + p.key).set({ ...p.content, key: p.key, dir: reviewDir(p.key), request: (REVIEWS[p.key] || '').slice(0, 4000), updatedAt: new Date().toISOString() });
    CLOUD.edited.add(p.key); applyContent(p.key, p.content); hideProposal();
    saveReview(p.key, ''); loadReview(p.key); cloudExtras(p.key);
    cloudNote($('rvCloud'), CLOUD.db ? 'Đã áp dụng và lưu vào trang. File nguồn trên máy chưa đổi; nhắn Claude “đồng bộ nội dung về file nguồn” khi cần.' : 'Đã áp dụng cho lần mở này (không lưu được vào trang).');
  } catch { cloudNote($('rvCloud'), 'Chưa lưu được vào trang. Thử bấm “Áp dụng” lại.'); }
  finally { $('rvApply').disabled = false; }
}
async function restoreOriginal() {
  const key = openKey; if (!key) return;
  $('rvRestore').disabled = true;
  try { if (CLOUD.db) await CLOUD.db.doc('content/' + key).delete(); CLOUD.edited.delete(key); applyContent(key, null); cloudExtras(key); cloudNote($('rvCloud'), 'Đã trả về nội dung gốc của module.'); }
  catch { cloudNote($('rvCloud'), 'Chưa khôi phục được. Thử lại.'); }
  finally { $('rvRestore').disabled = false; }
}
// Trạng thái các nút phụ thuộc module đang mở; showInfo() gọi lại qua loadReview → ở đây bắt bằng sự kiện bấm chip/khối.
function cloudExtras(key) {
  $('rvFix').hidden = !CLOUD.sample; $('rvFix').disabled = !REVIEWS[key] || !!CLOUD.ctl;
  $('rvRestore').hidden = !CLOUD.edited.has(key);
}
const loadReviewBase = loadReview;
loadReview = function (key) { loadReviewBase(key); if (CLOUD.proposal && CLOUD.proposal.key !== key) hideProposal(); if (CLOUD.ctl) CLOUD.ctl.abort(); cloudNote($('rvCloud'), ''); cloudExtras(key); };
$('rvText').addEventListener('input', () => { if (openKey) cloudExtras(openKey); });
$('rvFix').addEventListener('click', fixNow);
$('rvStop').addEventListener('click', () => CLOUD.ctl && CLOUD.ctl.abort());
$('rvApply').addEventListener('click', applyProposal);
$('rvDiscard').addEventListener('click', () => { hideProposal(); cloudNote($('rvCloud'), 'Đã bỏ đề xuất. Ghi chú vẫn còn.'); });
$('rvRestore').addEventListener('click', restoreOriginal);

// ---- Khởi động: chỉ khi trang chạy trong Claude
(async () => {
  if (!window.claude || typeof window.claude.use !== 'function') return;
  const [db, sample] = await Promise.all([window.claude.use('db').catch(() => null), window.claude.use('sample').catch(() => null)]);
  CLOUD.db = db; CLOUD.sample = sample;
  if (openKey) cloudExtras(openKey);
  if (sample || db) cloudNote($('rvOvCloud'), db ? 'Ghi chú ở đây được lưu vào trang. Phần giới thiệu không sửa tại trang được: trong cuộc trò chuyện với Claude chỉ cần nhắn “xử lý review”.' : '');
  if (!db) return;
  let first = true;
  db.collection('reviews').onSnapshot((snap) => {
    const remote = {};
    for (const d of snap.docs) { const v = d.data(); if (v && typeof v.text === 'string' && (d.id === 'overview' || ORDER.includes(d.id))) remote[d.id] = v.text.slice(0, 8000); }
    const editing = document.activeElement === $('rvText') ? openKey : document.activeElement === $('rvOvText') ? 'overview' : null;
    if (first && !snap.metadata.fromCache) { first = false; for (const k of Object.keys(REVIEWS)) if (!(k in remote)) cloudSaveReview(k); }      // ghi chú cũ trong trình duyệt được đưa lên trang
    else if (!first) for (const k of Object.keys(REVIEWS)) if (!(k in remote) && k !== editing && !CLOUD.timers[k]) delete REVIEWS[k];      // phiên Claude đã xử lý và xóa ghi chú
    for (const [k, text] of Object.entries(remote)) if (k !== editing) REVIEWS[k] = text;
    try { localStorage.setItem(REVIEW_KEY, JSON.stringify(REVIEWS)); } catch { /* bỏ qua */ }
    markReviews();
    if (openKey && openKey !== editing) { $('rvText').value = REVIEWS[openKey] || ''; $('rvCopy').disabled = !REVIEWS[openKey]; cloudExtras(openKey); }
    if (editing !== 'overview') { $('rvOvText').value = REVIEWS.overview || ''; $('rvOvCopy').disabled = !REVIEWS.overview; }
  }, () => { /* mất kết nối với kho dữ liệu: ghi chú vẫn nằm trong trình duyệt */ });
  db.collection('content').onSnapshot((snap) => {
    const seen = new Set();
    for (const d of snap.docs) {
      if (!ORDER.includes(d.id)) continue;
      const c = cleanContent(d.data()); if (!c) continue;
      seen.add(d.id);
      if (canon(plainOf(d.id)) !== canon(c)) applyContent(d.id, c);
    }
    for (const k of [...CLOUD.edited]) if (!seen.has(k) && !snap.metadata.fromCache) applyContent(k, null);
    if (!snap.metadata.fromCache || seen.size) CLOUD.edited = seen;
    if (openKey) cloudExtras(openKey);
  }, () => { /* không đọc được: trang hiện nội dung gốc */ });
})();
