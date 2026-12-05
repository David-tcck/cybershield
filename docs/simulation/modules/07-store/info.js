// Nội dung giải thích khi bấm vào module "store": tên ngắn (SHORT) và bảng chi tiết (INFO).
SHORT.store = 'Postgres (event)';
INFO.store = {
  title: 'PostgreSQL — kho event để tìm kiếm', tag: 'Dùng lại hạ tầng sẵn có · không thêm hệ thống mới',
  role: 'Lưu mọi event đã chuẩn hóa để đội vận hành tìm lại khi điều tra một alert. Đây là cùng một database với module <b>PostgreSQL (alert, rule)</b>, chỉ khác bảng: bảng <code>events</code> được phân vùng theo ngày. Khác với Loki, <code>tenant</code>, <code>user_id</code>, <code>src_ip</code> ở đây là cột có chỉ mục, nên lọc theo tenant không phải quét thân JSON.',
  how: [
    'Bảng <code>events</code> phân vùng theo ngày (<code>PARTITION BY RANGE (occurred_at)</code>); xóa dữ liệu cũ là bỏ nguyên một phân vùng, gần như tức thì.',
    'Khóa chính <code>(event_id, occurred_at)</code>; normalizer ghi bằng <code>INSERT … ON CONFLICT DO NOTHING</code> nên ghi lại không tạo bản trùng.',
    'Chỉ mục chính: <code>(tenant, occurred_at DESC)</code> cho mọi truy vấn điều tra; thêm chỉ mục cho <code>src_ip</code> và <code>user_id</code>; BRIN trên <code>occurred_at</code> để quét khoảng thời gian rẻ.',
    'Tìm chữ trong <code>message</code>: chỉ mục toàn văn (<code>tsvector</code> + GIN, hoặc BM25 qua <code>pg_textsearch</code> mà Postgres của Blocky đã bật).',
    'Trường lẻ của từng nguồn nằm trong cột <code>attributes</code> kiểu <code>jsonb</code>, có chỉ mục GIN khi cần.',
    'Ghi theo lô bằng <code>COPY</code> hoặc <code>INSERT</code> nhiều dòng, trong một giao dịch cho mỗi lô Kafka.',
    'Mỗi môi trường một database riêng; dữ liệu của STACKIT nằm trong STACKIT.',
  ],
  use: [
    'Mở một alert brute-force và xem toàn bộ event của IP đó trong 15 phút quanh thời điểm phát hiện.',
    'Tìm mọi hành động của một user_id trên một tenant trong ngày.',
    'Đếm số lần bị từ chối quyền theo tenant để vẽ biểu đồ trên Grafana.',
    'Nối event với alert trong cùng một câu SQL, việc mà kho tìm kiếm riêng không làm được.',
  ],
  issues: [
    ['Trùng vai trò với Loki', 'Log đã nằm ở Loki; lưu lại phần log bảo mật là lưu hai lần.', 'Chỉ lưu event đã lọc và chuẩn hóa (một phần nhỏ của log), thời hạn giữ ngắn. Đổi lại được lọc theo cột và nối với alert, hai việc Loki không làm tốt.'],
    ['Bảng phình to, truy vấn chậm dần', 'Không phân vùng, hoặc chỉ mục không khớp với điều kiện lọc.', 'Phân vùng theo ngày ngay từ đầu; chỉ mục kết hợp đúng thứ tự cột; kiểm tra bằng <code>EXPLAIN ANALYZE</code> rằng truy vấn chỉ chạm vài phân vùng.'],
    ['Tổng hợp trên khoảng thời gian dài chậm', 'Dashboard đếm theo giờ trên 30 ngày phải quét nhiều phân vùng.', 'Bảng tổng hợp sẵn theo giờ, cập nhật bằng một job nhỏ; dashboard đọc bảng đó thay vì bảng gốc.'],
    ['Quá nhiều chỉ mục làm chậm việc ghi', 'Mỗi chỉ mục là thêm việc cho mỗi dòng chèn.', 'Chỉ giữ chỉ mục có truy vấn thật dùng tới; bỏ chỉ mục không xuất hiện trong <code>pg_stat_user_indexes</code>.'],
    ['Lưu dữ liệu cá nhân quá lâu', 'Event có user_id và IP.', 'Thời hạn giữ rõ ràng và tự động bằng việc bỏ phân vùng; không lưu email; ghi lại quyết định này cho việc rà soát GDPR.'],
    ['Quên tạo phân vùng cho ngày mới', 'Chèn vào khoảng chưa có phân vùng sẽ lỗi.', 'Tạo trước vài ngày bằng pg_partman hoặc một job theo lịch; cảnh báo khi số phân vùng còn lại ít.'],
    ['Lưu lượng vượt sức một máy chủ', 'Mỗi ngày hàng chục triệu event cần giữ lâu.', 'Khi đo được con số đó mới xét tới kho tìm kiếm riêng (Elasticsearch hoặc OpenSearch). Hiện chưa đo, nên chưa đáng thêm một hệ thống.'],
    ['Mục tiêu 200.000 dòng log/giây', 'Giữ 30% là 60.000 dòng ghi mỗi giây, vượt trần giả định 40.000 của một máy chủ.', 'Bốn lựa chọn, theo thứ tự nên thử: siết bộ lọc ở Alloy; giữ chi tiết 7 ngày và tổng hợp theo giờ 90 ngày; tách kho event sang máy chủ PostgreSQL riêng; cuối cùng mới đổi sang kho cột hoặc kho tìm kiếm. Xem mục “Mục tiêu công suất” trong phần giới thiệu.'],
    ['Khối lượng lưu trữ lớn hơn dự tính', '30.000 dòng/giây là khoảng 2,6 tỉ dòng và 0,8–1 TB mỗi ngày kể cả chỉ mục.', 'Tính dung lượng cho cả thời hạn giữ trước khi chốt; nếu 30 ngày là 25–30 TB thì phải rút ngắn thời hạn hoặc giảm lượng giữ.'],
  ],
  stack: 'PostgreSQL trên hạ tầng sẵn có; bảng phân vùng theo ngày; tsvector + GIN hoặc pg_textsearch (BM25); client Go: pgx',
  live: () => `Đã ghi ${fmt(S.tot.proc)} event kể từ lúc bắt đầu mô phỏng.`,
};
