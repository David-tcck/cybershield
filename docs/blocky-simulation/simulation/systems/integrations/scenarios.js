/* Kịch bản của hệ thống này. Mỗi kịch bản chỉ ghi tham số khác mặc định.
   MỌI CON SỐ LÀ GIẢ ĐỊNH, chọn sao cho mỗi kịch bản làm nổi đúng MỘT nút thắt. */
const SCENARIO_BASE = { ...P };
addScenario('normal', 'Ngày thường, service theo kịp', {});
addScenario('peak', 'Cao điểm, chưa co giãn', {rps: 840});
addScenario('scaled', 'Cao điểm, đã bật tự co giãn', {rps: 840, auto: true});
addScenario('badinput', 'Một bên gọi dùng sai hình dạng dữ liệu', {rps: 280, badRate: 28});
addScenario('dbout', 'Pool kết nối database cạn', {rps: 560, dbPool: 4});
addScenario('fga', 'Chưa có trong danh sách cho phép của OpenFGA', {rps: 210, fgaUp: false});
addScenario('depdown', 'Một phụ thuộc không trả lời', {rps: 210, depsUp: false});
