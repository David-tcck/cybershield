/* Kịch bản của hệ thống này. Mỗi kịch bản chỉ ghi tham số khác mặc định.
   MỌI CON SỐ LÀ GIẢ ĐỊNH, chọn sao cho mỗi kịch bản làm nổi đúng MỘT nút thắt. */
const SCENARIO_BASE = { ...P };
addScenario('normal', 'Ngày thường, service theo kịp', {});
addScenario('peak', 'Cao điểm, chưa co giãn', {rps: 3});
addScenario('scaled', 'Cao điểm, đã bật tự co giãn', {rps: 3, auto: true});
addScenario('badinput', 'Một bên gọi dùng sai hình dạng dữ liệu', {rps: 1, badRate: 28});
addScenario('depdown', 'Một phụ thuộc không trả lời', {rps: 1, depsUp: false});
