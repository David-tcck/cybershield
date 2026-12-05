/* Kịch bản của hệ thống này. Mỗi kịch bản chỉ ghi tham số khác mặc định.
   MỌI CON SỐ LÀ GIẢ ĐỊNH, chọn sao cho mỗi kịch bản làm nổi đúng MỘT nút thắt. */
const SCENARIO_BASE = { ...P };
addScenario('normal', 'Ngày thường, service theo kịp', {});
addScenario('peak', 'Cao điểm, chưa co giãn', {rps: 330});
addScenario('scaled', 'Cao điểm, đã bật tự co giãn', {rps: 330, auto: true});
addScenario('badinput', 'Một bên gọi dùng sai hình dạng dữ liệu', {rps: 110, badRate: 28});
addScenario('dbout', 'Pool kết nối database cạn', {rps: 220, dbPool: 4});
addScenario('depdown', 'Một phụ thuộc không trả lời', {rps: 83, depsUp: false});
