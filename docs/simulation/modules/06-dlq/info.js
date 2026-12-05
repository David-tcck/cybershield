// Nội dung giải thích khi bấm vào module "dlq": tên ngắn (SHORT) và bảng chi tiết (INFO).
SHORT.dlq = 'Dead-letter';
INFO.dlq = {
  title: 'Dead-letter topic', tag: 'Lưới an toàn của pipeline',
  role: 'Topic <code>security-events-dlq</code> chứa những message không xử lý được: không giải mã nổi, không xác định được tenant, hoặc đã thử lại hết số lần cho phép. Nhờ vậy worker đi tiếp thay vì kẹt mãi ở một message.',
  how: [
    'Lỗi tạm thời (Elasticsearch, Redis, PostgreSQL chậm) được thử lại với khoảng chờ tăng dần.',
    'Lỗi vĩnh viễn (JSON hỏng, thiếu trường bắt buộc, không có tenant) vào thẳng dead-letter topic.',
    'Mỗi message kèm header: lý do lỗi, số lần đã thử, topic / partition / offset gốc.',
    'Một công cụ dòng lệnh nhỏ đọc dead-letter topic, thống kê theo lý do, và phát lại về topic gốc sau khi lỗi được sửa.',
  ],
  use: [
    'Phát hiện một dịch vụ của Blocky vừa đổi định dạng log.',
    'Sửa bộ ánh xạ rồi phát lại các message đã lỗi.',
    'Dùng số message vào dead-letter làm tín hiệu sức khỏe trên Grafana.',
  ],
  issues: [
    ['Dead-letter tăng đều đặn', 'Một bản phát hành mới của blocky đổi tên trường hoặc định dạng thời gian.', 'Thống kê theo lý do lỗi và theo dịch vụ nguồn; sửa bộ ánh xạ; thêm bài kiểm tra với log mẫu của bản mới.'],
    ['Dead-letter tăng đột biến', 'Một phụ thuộc phía sau chết khiến hàng loạt message hết lượt thử.', 'Lỗi do phụ thuộc là lỗi tạm thời: nên dừng đọc và chờ, không đẩy vào dead-letter.'],
    ['Không ai để ý', 'Message lỗi nằm im, dữ liệu âm thầm thiếu.', 'Cảnh báo trên Grafana khi có message mới; hiển thị con số trên dashboard của CyberShield.'],
    ['Dead-letter chứa dữ liệu cá nhân', 'Message thô chưa qua bước bỏ email.', 'Thời hạn giữ ngắn; quyền đọc topic chỉ cho đội vận hành.'],
  ],
  stack: 'Một topic Kafka riêng, thời hạn giữ ngắn; công cụ phát lại viết bằng Go',
  live: () => `Đã có ${fmt(S.tot.dlq)} message vào dead-letter trong mô phỏng (giả định ${RATE.poison * 10000} trên 10.000 dòng log không xử lý được).`,
};
