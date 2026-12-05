/* ======================================================================
   TRẠNG THÁI DÙNG CHUNG VÀ CÁC ĐIỂM ĐĂNG KÝ (kit)
   File này KHÔNG biết hệ thống nào đang được vẽ. Mọi thứ riêng của một hệ thống
   nằm trong systems/<khóa>/system.js, đọc qua biến SYS.
   Mỗi module trong modules/ tự đăng ký phần của mình vào các mảng dưới đây.

   MỌI CON SỐ TRONG MỌI MÔ PHỎNG CỦA BỘ NÀY LÀ GIẢ ĐỊNH, KHÔNG PHẢI SỐ ĐO.
   ====================================================================== */
const P = { ...SYS.params };          // tham số điều khiển; module thêm bằng Object.assign(P, {...})
const S = { r: {}, tot: { served: 0, blocked: 0, failed: 0, llm: 0 } };

const STAGES = [];       // (f) => void   — một tầng của mô hình; chạy theo thứ tự thư mục modules/01-…, 02-…
const RESETS = [];       // () => void    — xóa trạng thái riêng của khối khi đổi kịch bản
const HUDS = [];         // (r) => void   — cập nhật các ô số liệu của khối
const STORIES = [];      // (r) => [{ level: 'main' | 'note', html }]  — câu diễn giải của khối
const THEME_HOOKS = [];  // (t) => void   — đổi màu vật thể 3D của khối khi đổi giao diện
const SCENARIOS = [];
const LANE_NODES = [];   // { key, title, sub, color, x: () => số, dx? } — khối đặt trên mỗi làn

const INFO = {}, SHORT = {};      // nội dung giải thích; mỗi khối gán INFO.<khóa> và SHORT.<khóa>
/* @module-dirs */
const ORDER = SYS.order;

function addScenario(key, label, values) { SCENARIOS.push({ key, label, values }); }

function resetState() {
  S.tot = { served: 0, blocked: 0, failed: 0, llm: 0 };
  for (const fn of RESETS) fn();
}

// Một khung hình của mô hình. `f` là dòng chảy đi qua các tầng (hợp đồng giữa các module,
// xem CONTEXT.md của hệ thống). Các trường chung do kit đặt:
//   f.inn     đơn vị tải mỗi giây đi vào hệ thống
//   f.rest    phần còn đi tiếp sau tầng trước
//   f.blocked bị chặn trước khi vào xử lý
//   f.failed  hỏng vì hết chỗ hoặc phụ thuộc chết
//   f.served  xử lý xong, kit đặt sau mọi tầng
//   f.wait    độ trễ xếp hàng, tính bằng giây
// Các trường riêng của từng hệ thống do SYS.flow() khai báo.
function step(dt) {
  const f = { dt, inn: P.rps, rest: P.rps, blocked: 0, served: 0, failed: 0, wait: 0, llm: 0, ...SYS.flow() };
  for (const stage of STAGES) stage(f);
  f.served = Math.max(0, f.rest);
  S.tot.served += f.served * dt;
  S.tot.blocked += (f.blocked + (f.unauth || 0)) * dt;
  S.tot.failed += f.failed * dt;
  S.tot.llm += f.llm * dt;
  S.r = f;
}
