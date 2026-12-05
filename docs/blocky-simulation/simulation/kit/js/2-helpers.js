/* ---------- Hàm tiện ích dùng chung (lõi) ---------- */
const $ = (id) => document.getElementById(id);
// Ô số liệu chỉ có ở một số hệ thống: dùng opt() để build biết đây là tùy chọn, không phải id thiếu.
const opt = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat('vi-VN');
const fmt = (n) => n >= 1e6 ? nf.format(+(n / 1e6).toFixed(2)) + ' triệu' : nf.format(Math.round(n));
const fmtWait = (w) => w < 0.01 ? 'dưới 10 ms' : w < 1 ? Math.round(w * 1000) + ' ms' : w < 120 ? w.toFixed(1) + ' giây' : Math.round(w / 60) + ' phút';
const escHtml = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cls = (el, level) => { el.className = level; };
// Thanh mức đầy: f từ 0 đến 1, tự đổi màu xanh → vàng → đỏ
function setBar(id, f) {
  const el = $(id); el.style.width = Math.min(100, f * 100) + '%';
  el.style.background = f > 0.8 ? 'var(--bad)' : f > 0.3 ? 'var(--warn)' : 'var(--ok)';
}
