/* ======================================================================
   KỊCH BẢN MẶC ĐỊNH (lõi)
   Mỗi kịch bản chỉ cần ghi những tham số khác với mặc định (SCENARIO_BASE).
   Một module muốn thêm kịch bản của riêng mình thì gọi addScenario() trong ui.js của nó.
   Mọi con số là giả định để minh họa; lưu lượng log thật của Blocky chưa được đo.
   ====================================================================== */
const SCENARIO_BASE = { ...P };       // chụp giá trị mặc định sau khi mọi module đã khai báo tham số
addScenario('normal', 'Ngày thường — 2.000 dòng log/giây', {});
addScenario('peak', 'Giờ cao điểm — 20.000/giây, tự co giãn', { eps: 20000, auto: true });
addScenario('noisy', 'Một tenant bị tấn công dồn dập (thử đổi khóa partition)', { eps: 40000, hot: 60, cons: 6 });
addScenario('storm', 'Bão log — 300.000/giây vào cụm nền', { eps: 300000 });
addScenario('scaled', 'Bão log với cụm đã mở rộng và tự co giãn', { eps: 300000, brokers: 6, parts: 48, cons: 12, auto: true });
