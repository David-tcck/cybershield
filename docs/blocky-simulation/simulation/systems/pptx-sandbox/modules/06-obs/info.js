SHORT.obs = 'Quan sát';
INFO.obs = {
  title: 'Quan sát: log, số đo và cách tìm lỗi khi đã triển khai',
  tag: 'Vận hành',
  role: 'Chỗ nhìn thấy service này đang làm gì khi nó chạy trong cụm. Log container đi về Loki, xem qua Grafana.',
  how: [
    'Trong Loki, lọc theo nhãn deploy và env. Nhãn deploy của service này là `một container cho mỗi cuộc hội thoại, do mastra tạo`.',
    'Nhãn deploy là tên deployment của Kubernetes, không phải tên package, nên đoán sai là trả về rỗng mà không báo lỗi.',
    'Có hai Grafana: một cho htz-dev và staging, một cho prod và stackit kể từ ngày 11 tháng 11 năm 2026.',
    'Mức log nằm trong siêu dữ liệu có cấu trúc, trường detected_level.',
    'Dùng getSafeLogger khi ghi log ở chỗ chạy trước lúc logger kịp khởi tạo.',
  ],
  use: [
    'Tìm nguyên nhân một lỗi đã triển khai mà không cần quyền vào cụm.',
    'Xem một thay đổi vừa triển khai có sinh thêm lỗi không.',
    'Đếm số lần một nhánh lỗi chạy trong một khoảng thời gian.',
  ],
  issues: [
    ['Truy vấn trả về rỗng', 'Hỏi nhầm Grafana hoặc đoán sai nhãn deploy, cả hai đều trả rỗng không báo lỗi.', 'Chọn Grafana theo môi trường, rồi liệt kê giá trị nhãn deploy trước khi truy vấn.'],
    ['Lỗi quan trọng bị nuốt', 'Bắt ngoại lệ rồi bỏ qua thì sự cố thành im lặng.', 'Ghi log ở mức cảnh báo khi suy giảm, và ở mức thông tin khi phục hồi.'],
    ['Log lộ dữ liệu nhạy cảm', 'In nguyên thân request là lộ dữ liệu của tenant.', 'Che trường nhạy cảm ở lớp ghi log, đừng ghi nguyên giá trị.'],
  ],
  stack: 'Grafana Alloy thu log, Loki lưu, Grafana hiển thị. @botticelli/core cho logger, @botticelli/metrics cho số đo.',
  live: (r) => `${fmt(r.logLines)} dòng log/giây`,
};
