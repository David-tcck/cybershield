/* ======================================================================
   TRẠNG THÁI DÙNG CHUNG VÀ CÁC ĐIỂM ĐĂNG KÝ (lõi)
   Mỗi module trong modules/ tự đăng ký phần của mình vào các mảng dưới đây;
   lõi chỉ gọi lần lượt. Nhờ vậy mỗi khối sửa file của mình mà không đụng lõi.

   Mọi con số sức xử lý trong mô phỏng là GIẢ ĐỊNH THIẾT KẾ, không phải kết quả đo.
   ====================================================================== */
const P = { eps: 2000, sources: 800, hot: 0 };         // eps: dòng log/giây; sources: số tenant đang hoạt động; hot: % lưu lượng của một tenant ồn ào
const RATE = { poison: 0.0005, attack: 0.03 };            // tỉ lệ log không xử lý được; tỉ lệ event là dấu hiệu tấn công (giả định)
const S = { r: {}, tot: { proc: 0, drop: 0, dlq: 0, attack: 0 } };

const STAGES = [];       // (f) => void   — một tầng của mô hình; chạy theo thứ tự thư mục modules/01-…, 02-…, …
const RESETS = [];       // () => void    — xóa trạng thái riêng của khối khi đổi kịch bản
const HUDS = [];         // (r) => void   — cập nhật các ô số liệu của khối
const STORIES = [];      // (r) => [{ level: 'main' | 'note', html }]  — câu diễn giải của khối
const THEME_HOOKS = [];  // (t) => void   — đổi màu vật thể 3D của khối khi đổi giao diện
const SCENARIOS = [];
const LANE_NODES = [];   // { key, title, sub, color, x: () => số, dx? } — khối consumer đặt trên mỗi làn partition (module bus dựng)    // { key, label, values } — thêm bằng addScenario()

const INFO = {}, SHORT = {};      // nội dung giải thích; mỗi khối gán INFO.<khóa> và SHORT.<khóa>
/* @module-dirs */
const ORDER = ['logs', 'alloy', 'bus', 'processor', 'store', 'detector', 'windows', 'alerts', 'console', 'dlq', 'platform'];

function addScenario(key, label, values) { SCENARIOS.push({ key, label, values }); }

function resetState() {
  S.tot = { proc: 0, drop: 0, dlq: 0, attack: 0 };
  for (const fn of RESETS) fn();
}

// Một khung hình của mô hình. `f` là dòng chảy đi qua các tầng:
//   f.inn   dòng log sinh ra mỗi giây trên toàn bộ tenant
//   f.rest  lưu lượng còn đi tiếp sau tầng trước đó
//   f.skip  phần Alloy không rẽ sang Kafka (vẫn vào Loki, không phải mất mát)
//   f.drop  phần bị bỏ vì Kafka không nhận kịp (mất mát thật của nhánh bảo mật)
// Mỗi tầng được phép thêm trường riêng vào f (ghi rõ trong CONTEXT.md mục 5).
function step(dt) {
  const f = { dt, inn: P.eps, rest: P.eps, kept: P.eps, skip: 0, drop: 0, acc: 0, proc: 0, lagP: 0, lagD: 0, wait: 0 };
  for (const stage of STAGES) stage(f);
  S.tot.drop += f.drop * dt;
  S.r = f;
}
