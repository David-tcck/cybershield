// Nội dung giải thích khi bấm vào module "console": tên ngắn (SHORT) và bảng chi tiết (INFO).
SHORT.console = 'API + Grafana';
INFO.console = {
  title: 'API và Grafana — nơi đội vận hành làm việc', tag: 'Chỉ đội vận hành của Blocky dùng',
  role: 'Không có giao diện riêng. Đội vận hành xem alert trên Grafana mà họ đã dùng hằng ngày, nhận thông báo ở kênh chat, và thao tác qua một API nhỏ viết bằng Go (Gin). Tenant không truy cập hệ thống này, nên không cần phân quyền theo tenant.',
  how: [
    'API (Go + Gin): liệt kê và xem alert, đổi trạng thái, ghi chú, quản lý rule, tìm event trong PostgreSQL.',
    'Đăng nhập bằng Zitadel của Blocky (OIDC); chỉ nhóm vận hành / bảo mật được vào. API không mở ra Internet.',
    'Grafana: một dashboard alert (nguồn PostgreSQL), một dashboard điều tra (cùng nguồn PostgreSQL, truy vấn bảng events), một dashboard sức khỏe pipeline (nguồn Prometheus).',
    'Thông báo: alert mới mức cao được đẩy qua webhook tới kênh của đội vận hành, kèm đường dẫn tới dashboard điều tra đã lọc sẵn theo tenant và thời gian.',
    'Mỗi alert hiển thị rule đã khớp, giá trị vượt ngưỡng và các event bằng chứng.',
  ],
  use: [
    'Nhận thông báo, mở dashboard, xem event quanh thời điểm đó, quyết định là tấn công thật hay báo động giả.',
    'Tạm tắt một rule đang báo quá nhiều trong lúc chỉnh ngưỡng.',
    'Xem tuần này tenant nào có nhiều alert nhất.',
  ],
  issues: [
    ['Quá nhiều thông báo', 'Mọi alert đều đẩy vào kênh chat.', 'Chỉ đẩy mức cao; mức thấp xem trên dashboard; gộp thông báo cùng fingerprint.'],
    ['Lộ dữ liệu của tenant cho người không phận sự', 'Dashboard hiển thị user_id, IP, hành động của mọi tenant.', 'Giới hạn theo nhóm trong Zitadel và theo thư mục trong Grafana; ghi lại ai đã đổi trạng thái alert.'],
    ['API bị gọi từ ngoài cụm', 'Lộ qua gateway.', 'Không khai báo route trên Tyk; chỉ truy cập nội bộ hoặc qua VPN.'],
    ['Không có incident, phân công nhiều bước', 'Bản gọn chỉ có trạng thái và ghi chú trên alert.', 'Đủ cho một đội nhỏ. Nếu cần quy trình đầy đủ thì tích hợp với công cụ ticket đang dùng thay vì tự xây.'],
  ],
  stack: 'Go + Gin; OIDC qua Zitadel; Grafana sẵn có (nguồn PostgreSQL và Prometheus); webhook thông báo',
  live: () => `${alertsOpen()} alert đang mở sẽ hiện trên dashboard của đội vận hành.`,
};
