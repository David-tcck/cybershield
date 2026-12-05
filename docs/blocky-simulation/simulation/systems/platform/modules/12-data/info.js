SHORT.data = 'Dữ liệu';
INFO.data = {
  title: 'Nền móng dữ liệu: Postgres, NATS, Redis, S3, Restate',
  tag: 'Nền móng',
  role: 'Lớp hạ tầng mà gần như mọi service đứng lên. Postgres giữ dữ liệu nghiệp vụ và cả vector, NATS là xương sống sự kiện giữa các service, Redis giữ phiên và bộ nhớ tạm, kho đối tượng giữ tệp gốc, Restate làm cho các đường ống dài trở nên bền.',
  how: [
    'Mỗi service giữ dữ liệu của riêng nó, không service nào đọc bảng của service khác.',
    'Dữ liệu tách theo tenant: database hoặc schema riêng, tùy service.',
    'NATS JetStream mang sự kiện giữa các service, chủ đề đặt theo dạng ai.blockbrain.<miền>.<việc>.vN.',
    'Sự kiện không xử lý được sẽ rơi vào hàng đợi thư chết, chủ đề bắt đầu bằng ai.blockbrain.dlq.',
    'Restate làm đường ống dài trở nên bền, hiện dùng ở knowledge-service và workflows.',
    'Migration luôn sinh bằng công cụ, không bao giờ viết tay, vì viết tay làm hỏng dấu thời gian và bản chụp.',
  ],
  use: [
    'Một service đẩy sự kiện ra để service khác tự xử lý, không phải gọi thẳng.',
    'Tìm theo vector ngay trong Postgres thay vì dựng thêm một kho vector riêng.',
    'Chạy lại đúng chặng đã hỏng của một lần nạp tài liệu.',
  ],
  issues: [
    ['Sự kiện rơi vào thư chết mà không ai nhìn', 'Người tiêu thụ hỏng thì sự kiện vào hàng đợi thư chết và nằm im ở đó.', 'Theo dõi số lượng trong hàng đợi thư chết và báo động khi nó tăng, đừng chỉ dựa vào log.'],
    ['Pool kết nối database cạn', 'Khi tải cao, số kết nối cần vượt pool, nên request xếp hàng rồi hỏng.', 'Đặt kích thước pool theo số bản chạy, và suy giảm có kiểm soát thay vì để treo.'],
    ['Migration viết tay làm lệch nhật ký', 'Dấu thời gian và bản chụp sai thì rất khó sửa sau khi đã nhập vào nhánh chính.', 'Luôn sinh migration bằng công cụ và không sửa tay tệp nhật ký hay bản chụp.'],
  ],
  stack: 'PostgreSQL với pgvector, NATS JetStream, Redis, S3 (MinIO khi chạy máy cá nhân), Restate. Truy cập qua Drizzle và thư viện dùng chung @botticelli/pg-kit, @botticelli/events, @botticelli/nats.',
  live: (r) => `${fmt(r.dbQ)} truy vấn/giây, ${fmt(r.evts)} sự kiện/giây`,
};
