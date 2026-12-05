// Nội dung giải thích khi bấm vào module "processor": tên ngắn (SHORT) và bảng chi tiết (INFO).
SHORT.processor = 'Normalizer';
INFO.processor = {
  title: 'Normalizer — worker chuẩn hóa (Go)', tag: 'Mới · consumer group của topic raw',
  role: 'Đọc log thô từ Kafka, đổi mỗi dòng thành một event theo schema chung có <code>tenant</code>, bỏ dữ liệu cá nhân không cần, ghi vào PostgreSQL rồi chuyển tiếp cho detection-worker. Đây là nơi dùng goroutine, worker pool và xử lý theo lô.',
  how: [
    'Một goroutine đọc Kafka theo lô và đưa vào channel có giới hạn; một nhóm worker cố định lấy việc từ channel. Channel đầy thì việc đọc tự chậm lại (backpressure).',
    'Mỗi nguồn (blocky, Zitadel, Tyk, luồng mạng) có một bộ ánh xạ riêng sang schema chung.',
    'Xác định tenant: lấy trường <code>tenant</code> của blocky, hoặc tra org id / domain sang tên tenant với các nguồn khác.',
    'Bỏ <code>user_email</code>, chỉ giữ <code>user_id</code>. Sinh <code>event_id</code> ổn định từ nội dung để xử lý lại không tạo bản trùng.',
    'Ghi PostgreSQL theo lô (<code>COPY</code> hoặc <code>INSERT</code> nhiều dòng, một giao dịch mỗi lô); ghi topic normalized với khóa là tenant.',
    'Chỉ commit offset khi cả hai lần ghi thành công. Lỗi tạm thời thì thử lại có giới hạn; lỗi vĩnh viễn thì đưa vào dead-letter topic.',
  ],
  use: [
    'Đưa log từ bốn nguồn có định dạng khác nhau về một dạng để viết rule một lần.',
    'Xử lý bù hàng triệu dòng log sau khi PostgreSQL bảo trì xong.',
    'Thêm một nguồn log mới bằng cách viết thêm một bộ ánh xạ.',
  ],
  issues: [
    ['Không xác định được tenant', 'Log của nguồn ngoài blocky không có tên tenant, hoặc bảng tra chưa có tenant mới tạo.', 'Làm mới bảng tra định kỳ từ sổ đăng ký tenant; event không có tenant vào dead-letter topic, không gán bừa.'],
    ['PostgreSQL chậm kéo cả pipeline chậm', 'Ghi từng event một, hoặc máy chủ đang quá tải.', 'Ghi theo lô vài trăm tới vài nghìn event; khi PostgreSQL lỗi thì dừng đọc và chờ, không đẩy vào dead-letter.'],
    ['Xử lý trùng sau khi worker khởi động lại', 'Đã ghi xong nhưng chưa kịp commit offset.', 'An toàn nhờ <code>event_id</code> ổn định: <code>ON CONFLICT DO NOTHING</code> bỏ qua dòng đã có, bộ đếm chống trùng trên Redis bỏ qua lần hai.'],
    ['Một message hỏng làm kẹt cả partition', 'Worker thử lại mãi một message không bao giờ xử lý được.', 'Giới hạn số lần thử, sau đó chuyển sang dead-letter topic và đi tiếp.'],
    ['Rebalance liên tục', 'Một lô xử lý quá lâu nên Kafka coi worker đã chết.', 'Giảm kích thước lô hoặc tăng thời gian cho phép giữa hai lần poll; dùng static membership.'],
    ['Thêm worker mà lag không giảm', 'Mọi worker cùng ghi vào một database; trần của database thấp hơn tổng sức của worker.', 'Kiểm tra số liệu “Trần ghi” ở bảng Chỉ số. Khi database là trần thì phải giữ ít log hơn ở Alloy, tách máy chủ cho kho event, hoặc đổi kho. Thêm pod chỉ tốn tiền.'],
  ],
  stack: 'Go: goroutine + worker pool + channel có giới hạn; client Kafka (franz-go hoặc kafka-go); client PostgreSQL pgx (ghi theo lô)',
  live: (r) => `${Math.min(P.cons, P.parts)} worker hữu ích × ${nf.format(P.cap)} = trần ${fmt(r.capProc)}/giây. Đang nhận ${fmt(r.acc)}/giây, tồn ${fmt(r.lagP)} message.`,
};
