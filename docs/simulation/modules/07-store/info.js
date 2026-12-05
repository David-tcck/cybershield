// Nội dung giải thích khi bấm vào module "store": tên ngắn (SHORT) và bảng chi tiết (INFO).
SHORT.store = 'Elasticsearch';
INFO.store = {
  title: 'Elasticsearch — kho event để tìm kiếm', tag: 'Mới · chạy trên Kubernetes của Blocky',
  role: 'Lưu mọi event đã chuẩn hóa để đội vận hành tìm lại khi điều tra một alert. Khác với Loki, <code>tenant</code>, <code>user_id</code>, <code>src_ip</code> ở đây là trường được đánh chỉ mục, nên lọc theo tenant không phải quét thân JSON.',
  how: [
    'Mỗi ngày một index (ví dụ <code>cybershield-events-2026.12.05</code>), có mapping cố định cho các trường chung.',
    'Normalizer ghi theo lô bằng Bulk API; id document là <code>event_id</code> nên ghi lại không tạo bản trùng.',
    'Chính sách vòng đời tự xóa index cũ sau thời hạn giữ (đề xuất 30 ngày, cần đội Blocky chốt).',
    'API của CyberShield và Grafana truy vấn trực tiếp; mọi truy vấn điều tra đều lọc theo tenant và khoảng thời gian.',
    'Mỗi môi trường một cụm riêng; dữ liệu của STACKIT nằm trong STACKIT.',
  ],
  use: [
    'Mở một alert brute-force và xem toàn bộ event của IP đó trong 15 phút quanh thời điểm phát hiện.',
    'Tìm mọi hành động của một user_id trên một tenant trong ngày.',
    'Đếm số lần bị từ chối quyền theo tenant để vẽ biểu đồ trên Grafana.',
  ],
  issues: [
    ['Trùng vai trò với Loki', 'Log đã nằm ở Loki; thêm Elasticsearch là lưu hai lần phần log bảo mật.', 'Chỉ lưu event đã lọc và chuẩn hóa (một phần nhỏ của log), thời hạn giữ ngắn. Nếu đội hạ tầng không chấp nhận thêm một cụm, phương án thay thế là chỉ lưu alert và trỏ ngược về Loki.'],
    ['Mapping bùng nổ', 'Mỗi nguồn thêm trường tùy ý, số trường tăng không kiểm soát.', 'Mapping chặt cho trường chung; phần còn lại vào một trường <code>attributes</code> kiểu flattened.'],
    ['Ghi chậm lúc cao điểm', 'Lô quá nhỏ, hoặc refresh quá dày.', 'Tăng kích thước lô, giãn refresh interval cho index đang ghi.'],
    ['Lưu dữ liệu cá nhân quá lâu', 'Event có user_id và IP.', 'Thời hạn giữ rõ ràng và tự động; không lưu email; ghi lại quyết định này cho việc rà soát GDPR.'],
    ['Đĩa đầy', 'Không có chính sách vòng đời hoặc lưu lượng tăng.', 'Bật chính sách vòng đời từ ngày đầu; cảnh báo khi đĩa vượt 75%.'],
  ],
  stack: 'Elasticsearch trên Kubernetes (đề xuất: operator ECK); index theo ngày + chính sách vòng đời; client Go chính thức',
  live: () => `Đã ghi ${fmt(S.tot.proc)} event kể từ lúc bắt đầu mô phỏng.`,
};
