/* Kịch bản của hệ thống này. Mỗi kịch bản chỉ ghi tham số khác mặc định.
   MỌI CON SỐ LÀ GIẢ ĐỊNH, chọn sao cho mỗi kịch bản làm nổi đúng MỘT nút thắt. */
const SCENARIO_BASE = { ...P };
addScenario('normal', 'Ngày thường, cả hai thế hệ cùng chạy', {});
addScenario('peak', 'Cao điểm giờ hành chính, chưa co giãn', {rps: 2400});
addScenario('scaled', 'Cao điểm, đã bật tự co giãn', {rps: 2400, auto: true});
addScenario('noisy', 'Một tenant ồn ào chiếm 65% lưu lượng', {rps: 1600, hot: 65});
addScenario('fga', 'Service mới chưa có trong danh sách cho phép của OpenFGA', {rps: 900, fgaUp: false});
addScenario('llmdown', 'LiteLLM sự cố, mọi tính năng AI dừng', {rps: 900, litellmUp: false});
addScenario('dbout', 'Pool kết nối database cạn', {rps: 1800, dbPool: 20});
addScenario('cutover', 'Đã chuyển phần lớn lưu lượng sang Atrio', {rps: 1400, v1Share: 5});
