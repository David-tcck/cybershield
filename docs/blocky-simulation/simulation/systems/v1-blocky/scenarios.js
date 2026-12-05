/* ======================================================================
   KỊCH BẢN của hệ thống này.
   Mỗi kịch bản chỉ ghi những tham số khác với mặc định (SCENARIO_BASE).
   MỌI CON SỐ LÀ GIẢ ĐỊNH. Giá trị chọn sao cho mỗi kịch bản làm nổi đúng MỘT nút thắt.
   ====================================================================== */
const SCENARIO_BASE = { ...P };       // chụp giá trị mặc định sau khi mọi module đã khai báo tham số
addScenario('normal', 'Ngày thường trên cụm prod (AWS)', {});
addScenario('peak', 'Cao điểm giờ hành chính, chưa co giãn', { rps: 1800 });
addScenario('scaled', 'Cao điểm, đã bật tự co giãn', { rps: 1800, auto: true });
addScenario('noisy', 'Một tenant ồn ào chiếm 65% lưu lượng', { rps: 1200, hot: 65 });
addScenario('poolout', 'Mongo chậm, pool kết nối cạn', { rps: 900, mongoPool: 4 });
addScenario('llmdown', 'LiteLLM sự cố, mọi tính năng AI chết', { rps: 700, litellmUp: false });
addScenario('stackit', 'Cụm STACKIT: nhỏ hơn, thiếu một số service', { rps: 90, tenants: 66, pods: 3 });
