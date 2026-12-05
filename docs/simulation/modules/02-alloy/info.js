// Nội dung giải thích khi bấm vào module "alloy": tên ngắn (SHORT) và bảng chi tiết (INFO).
SHORT.alloy = 'Alloy';
INFO.alloy = {
  title: 'Alloy — thu log và rẽ nhánh sang Kafka', tag: 'Có sẵn · thêm một nhánh cấu hình',
  role: 'Alloy đang thu stdout của mọi container và đẩy vào Loki. CyberShield không thay đường đó; nó thêm một nhánh thứ hai: những dòng log liên quan bảo mật được ghi thêm vào Kafka. Loki vẫn nhận đủ như cũ, nên việc vận hành hiện tại không đổi.',
  how: [
    'Nhánh cũ giữ nguyên: container → Alloy → Loki → Grafana.',
    'Nhánh mới: một bộ lọc chỉ cho qua log của các nguồn và loại sự kiện có rule dùng tới, rồi xuất sang Kafka bằng thành phần <code>otelcol.exporter.kafka</code> của Alloy.',
    'Lọc ngay tại Alloy để phần lớn log vận hành (debug, health check) không tốn Kafka và PostgreSQL.',
    'Gom lô trước khi ghi Kafka; có bộ đệm để chịu được lúc Kafka chậm.',
    'Khi Kafka nghẽn quá lâu và bộ đệm đầy, nhánh bảo mật bỏ bớt log và tăng một bộ đếm; nhánh Loki không bị ảnh hưởng.',
    'Mỗi môi trường có Alloy riêng, ghi vào Kafka của chính môi trường đó. Log của STACKIT không rời STACKIT.',
  ],
  use: [
    'Bật CyberShield cho một môi trường bằng một thay đổi cấu hình Alloy qua ArgoCD, không sửa dịch vụ nào.',
    'Thêm một nguồn log mới vào phát hiện tấn công bằng cách nới bộ lọc.',
    'Tắt nhanh nhánh bảo mật khi có sự cố mà không ảnh hưởng tới Loki.',
  ],
  issues: [
    ['Nhánh mới làm chậm nhánh Loki', 'Hai nhánh dùng chung một hàng đợi hoặc nhánh Kafka chặn khi nghẽn.', 'Tách hàng đợi cho từng nhánh; nhánh Kafka được phép bỏ log khi đầy, không được chặn.'],
    ['Lọc quá tay làm mất dữ liệu cần cho rule', 'Bộ lọc viết theo tên logger hoặc mức log, rule mới cần loại log chưa cho qua.', 'Coi bộ lọc là một phần của rule: thêm rule thì rà lại bộ lọc; có bài thử gửi log mẫu và kiểm tra nó tới Kafka.'],
    ['Lọc quá lỏng làm đầy Kafka và PostgreSQL', 'Cho qua cả log debug.', 'Theo dõi tỉ lệ log được giữ; đặt cảnh báo khi tỉ lệ này tăng đột ngột.'],
    ['Định dạng message trên Kafka', 'Thành phần xuất của Alloy ghi theo định dạng OTLP hoặc dạng thô, tùy cấu hình.', 'Chốt một định dạng và viết bộ giải mã tương ứng trong worker; ghi rõ trong tài liệu để hai bên không lệch.'],
    ['Mất log khi pod Alloy khởi động lại', 'Bộ đệm nằm trong bộ nhớ.', 'Chấp nhận với nhánh bảo mật, hoặc bật bộ đệm trên đĩa; ghi nhận số log bị bỏ bằng metric.'],
    ['Một tenant bị tấn công chiếm hết đường ống', 'Bão log của một tenant đẩy log của 800 tenant khác ra khỏi nhánh bảo mật.', 'Giới hạn tốc độ theo tenant ngay tại Alloy, không chỉ giới hạn tổng. Mỗi tenant có một hạn mức; vượt thì chỉ phần của tenant đó bị bỏ.'],
    ['Ở mục tiêu 200.000 dòng/giây, bộ lọc quyết định tất cả', 'Giữ 30% là 60.000 event/giây phải ghi, vượt trần của một máy chủ PostgreSQL.', 'Siết bộ lọc xuống 5–15%: phần lớn log không rule nào dùng tới. Đây là cách rẻ nhất để đạt mục tiêu công suất; xem mục “Mục tiêu công suất” trong phần giới thiệu.'],
  ],
  stack: 'Grafana Alloy (đã có trong cụm); thêm bộ lọc và otelcol.exporter.kafka; cấu hình qua Helm + ArgoCD',
  live: (r) => `Giữ ${P.keep}% log cho phát hiện tấn công: ${fmt(r.kept)}/giây sang Kafka, ${fmt(r.skip)}/giây chỉ vào Loki.${r.drop > 1 ? ` Đang bỏ ${fmt(r.drop)}/giây vì Kafka nghẽn.` : ''}`,
};
