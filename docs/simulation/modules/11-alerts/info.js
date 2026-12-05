// Nội dung giải thích khi bấm vào module "alerts": tên ngắn (SHORT) và bảng chi tiết (INFO).
SHORT.alerts = 'PostgreSQL';
INFO.alerts = {
  title: 'PostgreSQL — alert và rule', tag: 'Database riêng của CyberShield',
  role: 'Lưu những thứ cần bền và cần quan hệ: rule, alert, ghi chú xử lý, bảng tra tenant. Alert được gộp theo fingerprint bằng ràng buộc duy nhất, nên hai worker cùng phát hiện một việc vẫn chỉ ra một alert.',
  how: [
    'Bảng <code>rules</code>: định nghĩa rule, trạng thái bật / tắt, ngưỡng riêng theo tenant.',
    'Bảng <code>alerts</code>: có cột <code>tenant</code> (để trống với alert xuyên tenant), mức nghiêm trọng, trạng thái, lần đầu và lần cuối thấy, số lần xuất hiện, giá trị đã khớp, danh sách <code>event_id</code> làm bằng chứng.',
    'Ghi alert bằng một câu <code>INSERT … ON CONFLICT (fingerprint) WHERE trạng thái đang mở DO UPDATE</code>.',
    'Chỉ mục theo (trạng thái, mức nghiêm trọng, thời gian) và theo tenant cho các truy vấn của dashboard.',
    'CyberShield dùng một database riêng, không đặt vào database <code>blockbrain</code> nơi mỗi tenant một schema.',
  ],
  use: [
    'Liệt kê alert đang mở, mức cao trước.',
    'Xem mọi alert của một tenant trong tuần.',
    'Đánh dấu một alert là báo động giả kèm ghi chú.',
  ],
  issues: [
    ['Truy vấn danh sách chậm dần', 'Bảng alert lớn lên, truy vấn lọc theo trạng thái và sắp theo thời gian không có chỉ mục phù hợp.', 'Chỉ mục kết hợp đúng với điều kiện lọc và thứ tự sắp; phân trang theo con trỏ thay vì OFFSET; xem kế hoạch thực thi bằng EXPLAIN ANALYZE.'],
    ['Hai worker tạo hai alert cho cùng một việc', 'Kiểm tra rồi mới chèn, không có ràng buộc.', 'Ràng buộc duy nhất một phần trên fingerprint của alert đang mở, và dùng upsert.'],
    ['Đặt chung database với blocky', 'Tiện, nhưng một lỗi ở CyberShield có thể chạm vào dữ liệu tenant.', 'Database và tài khoản riêng, chỉ có quyền trên database đó.'],
    ['Cạn kết nối', 'Mỗi worker mở nhiều kết nối.', 'Giới hạn pool trong từng worker; tổng không vượt giới hạn của máy chủ.'],
  ],
  stack: 'PostgreSQL (database riêng trên hạ tầng sẵn có); client Go: pgx; migration bằng công cụ như golang-migrate',
  live: () => `${fmt(S.tot.attack)} event tấn công đã xử lý → ${alertsOpen()} alert đang mở.`,
};
