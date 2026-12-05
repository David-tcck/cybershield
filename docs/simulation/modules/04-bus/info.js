// Nội dung giải thích khi bấm vào module "bus": tên ngắn (SHORT) và bảng chi tiết (INFO).
SHORT.bus = 'Kafka';
INFO.bus = {
  title: 'Kafka — hàng đợi giữa thu log và xử lý', tag: 'Mới · chạy trên Kubernetes của Blocky',
  role: 'Kafka tách việc thu log khỏi việc xử lý. Alloy ghi nhanh rồi đi tiếp; worker đọc theo tốc độ của mình. Khi worker chậm hoặc đang triển khai lại, log nằm chờ trên đĩa của Kafka thay vì mất. Khóa partition là <code>tenant</code>, nên log của một tenant luôn đúng thứ tự và một tenant ồn ào chỉ làm chậm partition của chính nó.',
  how: [
    'Ba topic: <code>blocky-logs-raw</code> (log thô từ Alloy), <code>security-events-normalized</code> (event đã chuẩn hóa), <code>security-events-dlq</code> (message lỗi).',
    'Khóa partition là tenant: mọi event của một tenant vào cùng một partition, giữ đúng thứ tự.',
    'Mỗi nhóm worker là một consumer group; Kafka chia partition cho các bản đang chạy và chia lại khi một bản chết.',
    'Worker chỉ commit offset sau khi xử lý xong, nên chết giữa chừng thì đọc lại, không mất (at-least-once).',
    'Lag (số message chưa đọc) là tín hiệu sức khỏe chính: lag tăng nghĩa là alert đang đến trễ.',
    'Thời hạn giữ message vài ngày, đủ để phát lại khi sửa lỗi ở worker.',
  ],
  use: [
    'Triển khai lại worker giữa giờ cao điểm mà không mất log.',
    'Chịu một đợt log tăng vọt: Kafka giữ phần dư, worker xử lý bù dần.',
    'Sửa một lỗi chuẩn hóa rồi phát lại vài giờ log từ topic raw.',
  ],
  issues: [
    ['Tenant ồn ào làm nghẽn một partition', 'Một tenant bị tấn công hoặc lỗi lặp sinh log gấp nhiều lần bình thường; tất cả vào một partition.', 'Các tenant khác không bị ảnh hưởng, đó là điều mong muốn. Với tenant đó: đổi khóa thành tenant + IP để trải ra nhiều partition (đổi lại mất thứ tự trong tenant), hoặc giới hạn tốc độ theo tenant ở worker.'],
    ['Lag tăng dần', 'Worker xử lý chậm hơn tốc độ log vào.', 'Thêm bản worker (tối đa bằng số partition), ghi PostgreSQL theo lô lớn hơn, tìm bước chậm nhất.'],
    ['Thêm worker không giúp gì', 'Số worker đã bằng số partition.', 'Tăng số partition. Lưu ý: tăng partition làm tenant đổi sang partition khác, nên làm lúc lag bằng 0.'],
    ['Đĩa broker đầy', 'Lưu lượng cao hơn dự tính so với thời hạn giữ.', 'Đặt giới hạn giữ theo cả thời gian lẫn dung lượng; cảnh báo khi đĩa vượt 70%.'],
    ['Mục tiêu 200.000 dòng/giây', 'Với bộ lọc giữ 30% là 60.000 message/giây, khoảng 15 MB/giây.', 'Đây là phần dễ nhất của mục tiêu: 3–4 broker theo giả định 50.000/broker là đủ. Kafka không phải chỗ gãy; PostgreSQL mới là.'],
    ['Bão log do DDoS vượt trần ghi của cụm', 'Lưu lượng gấp hàng chục lần bình thường trong vài phút.', 'Alloy bỏ bớt ở nhánh bảo mật và đếm số đã bỏ — mất một phần dữ liệu nhưng Loki và việc vận hành không bị ảnh hưởng. Thêm broker không kịp trong lúc đang bị tấn công; phải chuẩn bị trước hoặc chấp nhận bỏ.'],
    ['Thêm một hệ thống phải vận hành', 'Blocky chưa có Kafka; phải chạy trên cả prod AWS lẫn STACKIT.', 'Dùng operator trên Kubernetes (ví dụ Strimzi), 3 broker mỗi môi trường, triển khai bằng Helm + ArgoCD như các dịch vụ khác. Đây là chi phí thật cần đội hạ tầng đồng ý.'],
  ],
  stack: 'Apache Kafka trên Kubernetes (đề xuất: operator Strimzi), 3 broker, replication factor 3; client Go: franz-go hoặc kafka-go',
  live: (r) => `${P.brokers} broker ≈ ${fmt(r.capKafka)}/giây, ${P.parts} partition, khóa: ${P.subkey ? 'tenant + IP' : 'tenant'}. Đang tồn ${fmt(r.lagP)} (raw) + ${fmt(r.lagD)} (normalized) message.`,
};
