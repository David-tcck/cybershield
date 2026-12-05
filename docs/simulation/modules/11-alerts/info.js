// Nội dung giải thích khi bấm vào module "alerts": tên ngắn (SHORT) và bảng chi tiết (INFO).
SHORT.alerts = 'Postgres (alert)';
INFO.alerts = {
  title: 'PostgreSQL — alert, rule và tìm alert tương tự', tag: 'Cùng database với kho event · database riêng của CyberShield',
  role: 'Lưu những thứ cần bền và cần quan hệ: rule, alert, ghi chú xử lý, bảng tra tenant. Alert được gộp theo fingerprint bằng ràng buộc duy nhất, nên hai worker cùng phát hiện một việc vẫn chỉ ra một alert. Vì event cũng nằm trong database này, alert nối thẳng với bằng chứng của nó bằng một câu SQL. Mỗi alert còn có một vector mô tả để tìm các alert cũ <b>gần nghĩa</b>, dùng pgvector.',
  how: [
    'Bảng <code>rules</code>: định nghĩa rule, trạng thái bật / tắt, ngưỡng riêng theo tenant.',
    'Bảng <code>alerts</code>: fingerprint, rule, <code>tenant</code> (để trống với alert xuyên tenant), mức nghiêm trọng, trạng thái, lần đầu và lần cuối thấy, số lần xuất hiện, giá trị đã khớp, danh sách <code>event_id</code> làm bằng chứng.',
    'Ghi alert bằng một câu <code>INSERT … ON CONFLICT (fingerprint) WHERE trạng thái đang mở DO UPDATE</code>.',
    'Chỉ mục theo (trạng thái, mức nghiêm trọng, thời gian) và theo tenant cho các truy vấn của dashboard.',
    'Cột <code>embedding vector(…)</code> giữ vector của tiêu đề và phần mô tả alert; chỉ mục HNSW của pgvector để tìm alert gần nhất.',
    'Vector được sinh khi tạo alert, bằng một lời gọi embedding qua LiteLLM của Blocky. Chỉ alert mới cần, không phải mọi event, nên chi phí nhỏ.',
    'CyberShield dùng một database riêng, không đặt vào database <code>blockbrain</code> nơi mỗi tenant một schema.',
  ],
  use: [
    'Liệt kê alert đang mở, mức cao trước.',
    'Xem mọi alert của một tenant trong tuần.',
    'Đánh dấu một alert là báo động giả kèm ghi chú.',
    'Mở một alert và xem ngay các alert cũ gần nghĩa cùng cách xử lý lần trước.',
  ],
  issues: [
    ['Truy vấn danh sách chậm dần', 'Bảng alert lớn lên, truy vấn lọc theo trạng thái và sắp theo thời gian không có chỉ mục phù hợp.', 'Chỉ mục kết hợp đúng với điều kiện lọc và thứ tự sắp; phân trang theo con trỏ thay vì OFFSET; xem kế hoạch thực thi bằng <code>EXPLAIN ANALYZE</code>.'],
    ['Hai worker tạo hai alert cho cùng một việc', 'Kiểm tra rồi mới chèn, không có ràng buộc.', 'Ràng buộc duy nhất một phần trên fingerprint của alert đang mở, và dùng upsert.'],
    ['Đặt chung database với blocky', 'Tiện, nhưng một lỗi ở CyberShield có thể chạm vào dữ liệu tenant.', 'Database và tài khoản riêng, chỉ có quyền trên database đó.'],
    ['Cạn kết nối', 'Mỗi worker mở nhiều kết nối, cộng thêm việc ghi event vào cùng database.', 'Giới hạn pool trong từng worker; tổng không vượt giới hạn của máy chủ; cân nhắc PgBouncer.'],
    ['Alert tương tự trả về rác', 'Vector sinh từ câu mô tả quá chung nên alert nào cũng giống nhau.', 'Nhúng cả tên rule, loại đối tượng và phần giá trị đã khớp; đặt ngưỡng khoảng cách và chỉ hiện khi đủ gần.'],
    ['Lời gọi embedding làm chậm việc tạo alert', 'Chờ model trả lời rồi mới ghi alert.', 'Ghi alert trước, sinh vector ở một job nền; alert vẫn hiện ngay, phần "tương tự" đến sau vài giây.'],
    ['Việc ghi event ảnh hưởng truy vấn alert', 'Hai loại tải trên cùng một máy chủ.', 'Theo dõi độ trễ truy vấn; nếu đụng nhau thì tách event sang một máy chủ PostgreSQL riêng, không cần đổi mã.'],
  ],
  stack: 'PostgreSQL (database riêng trên hạ tầng sẵn có) + pgvector; client Go: pgx; migration bằng công cụ như golang-migrate; embedding lấy qua LiteLLM',
  live: () => `${fmt(S.tot.attack)} event tấn công đã xử lý → ${alertsOpen()} alert đang mở.`,
};
