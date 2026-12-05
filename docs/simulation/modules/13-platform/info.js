// Nội dung giải thích khi bấm vào module "platform": tên ngắn (SHORT) và bảng chi tiết (INFO).
SHORT.platform = 'Vận hành';
INFO.platform = {
  title: 'Vận hành trên hạ tầng của Blocky', tag: 'Kubernetes · Helm · ArgoCD · Prometheus',
  role: 'CyberShield không có hạ tầng riêng. Nó chạy trong các cụm Kubernetes của Blocky, triển khai và giám sát bằng đúng công cụ Blocky đang dùng. Mỗi môi trường một bản độc lập; dữ liệu không đi từ môi trường này sang môi trường khác.',
  how: [
    'Đóng gói: mỗi worker một image Docker; chạy thử tại máy bằng Docker Compose (Kafka, Redis, PostgreSQL có pgvector, Prometheus, Grafana).',
    'Triển khai: Helm chart trong repo workloads, ArgoCD đồng bộ, như mọi dịch vụ khác của Blocky.',
    'Bốn môi trường: htz-dev, staging, prod (AWS) và stackit (prod chủ quyền EU). Prod và stackit là hai bản tách biệt hoàn toàn.',
    'Giám sát: mỗi worker mở <code>/metrics</code>; Prometheus thu; Grafana vẽ thông lượng, độ trễ xử lý, lag, số message vào dead-letter, số alert.',
    'Tự co giãn: số bản worker tăng giảm theo lag của Kafka (đề xuất dùng KEDA), tối đa bằng số partition.',
    'Bí mật (mật khẩu database, khóa Kafka) lấy từ Infisical; network policy chỉ cho worker nói chuyện với đúng các dịch vụ nó cần.',
  ],
  use: [
    'Bật CyberShield ở staging trước, chạy song song một thời gian rồi mới lên prod.',
    'Xem một dashboard để biết pipeline có đang trễ không.',
    'Chịu giờ cao điểm bằng cách tự thêm worker.',
  ],
  issues: [
    ['Hai production, hai nhà cung cấp', 'Prod trên AWS dùng Cilium, STACKIT dùng Calico; khác nhau về network policy và dịch vụ quản lý sẵn có.', 'Helm chart không phụ thuộc nhà cung cấp; network policy viết theo chuẩn Kubernetes; kiểm thử trên cả hai trước khi phát hành.'],
    ['Dữ liệu EU rời khỏi STACKIT', 'Dùng chung một Kafka hoặc một database cho cả hai production cho tiện.', 'Không dùng chung. Mỗi môi trường có đủ Kafka, Redis và PostgreSQL của riêng nó.'],
    ['Thêm một hệ thống có trạng thái', 'Kafka là thứ duy nhất mới với Blocky; Redis và PostgreSQL thì hạ tầng đã quen.', 'Vẫn là chi phí vận hành lớn nhất của dự án và cần đội hạ tầng đồng ý trước, nhưng nhỏ hơn hẳn so với việc thêm cả một kho tìm kiếm riêng. Dùng operator để giảm việc tay.'],
    ['Auto scaling dao động', 'Thêm bớt worker liên tục gây rebalance.', 'Khoảng chờ giữa hai lần co giãn; giảm chậm hơn tăng.'],
    ['Pipeline chết mà không ai biết', 'CyberShield im lặng trông giống như không có tấn công.', 'Cảnh báo khi thông lượng về 0 trong giờ làm việc, khi lag vượt ngưỡng, khi Alloy bỏ log.'],
  ],
  stack: 'Docker, Kubernetes, Helm, ArgoCD, Prometheus, Grafana, Infisical; đề xuất thêm KEDA cho co giãn theo lag',
  live: () => P.auto ? `Auto scaling đang bật: số worker tự chỉnh theo lag, tối đa ${P.parts} (bằng số partition).${S.scaling ? ' Vừa đổi: ' + S.scaling + '.' : ''}` : 'Auto scaling đang tắt; số worker do bạn đặt bằng thanh trượt.',
};
