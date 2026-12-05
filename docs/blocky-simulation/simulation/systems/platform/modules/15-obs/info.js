SHORT.obs = 'Quan sát';
INFO.obs = {
  title: 'Quan sát: Alloy, Loki, Grafana',
  tag: 'Vận hành',
  role: 'Chỗ nhìn thấy chuyện gì đang xảy ra khi đã triển khai. Alloy thu log của container, Loki lưu, Grafana hiển thị và cho truy vấn. Bên cạnh đó analytics-service, reporting và product-insights trả lời câu hỏi về mức dùng và chi phí.',
  how: [
    'Mọi service đã triển khai đẩy log container về Loki.',
    'Có hai Grafana riêng: một cho htz-dev và staging, một cho prod và stackit kể từ ngày 11 tháng 11 năm 2026.',
    'Nhãn quan trọng là env (cụm) và deploy (tên deployment của Kubernetes, không phải tên service).',
    'Tên deploy có khi khác tên service, ví dụ blocky hiện ra thành botticelli-blocky-blocky.',
    'Hỏi sai Grafana hoặc sai nhãn deploy thì trả về không dòng nào, không báo lỗi, trông y như service đang im lặng.',
    'analytics-service nhận sự kiện dùng tài nguyên từ NATS rồi áp hạn mức Compute Block theo người dùng.',
  ],
  use: [
    'Tìm nguyên nhân một lỗi đã triển khai mà không cần quyền vào cụm.',
    'Xem một tenant đang tiêu bao nhiêu token và chi phí bao nhiêu.',
    'Cảnh báo khi một người dùng chạm hạn mức Compute Block.',
  ],
  issues: [
    ['Truy vấn đúng nhưng hỏi nhầm Grafana', 'Log của prod đã chuyển sang Grafana khác, nên hỏi chỗ cũ trả về rỗng mà không báo lỗi.', 'Chọn Grafana theo môi trường và theo khoảng thời gian trước khi kết luận là không có log.'],
    ['Đoán sai nhãn deploy', 'Bộ chọn luồng của Loki so khớp đúng tuyệt đối, nên sai một chút là ra rỗng.', 'Liệt kê giá trị nhãn deploy rồi mới truy vấn.'],
    ['Chi phí mô hình phát hiện quá muộn', 'Token tiêu rồi mới thấy trên báo cáo.', 'Đẩy sự kiện dùng token ngay lúc dùng và áp hạn mức Compute Block theo thời gian thực.'],
  ],
  stack: 'Grafana Alloy thu log, Loki lưu, Grafana hiển thị. analytics-service, reporting và product-insights là Hono trên Bun với Postgres và NATS, cổng 4070, 4071 và 4098.',
  live: (r) => `${fmt(r.logLines)} dòng log/giây`,
};
