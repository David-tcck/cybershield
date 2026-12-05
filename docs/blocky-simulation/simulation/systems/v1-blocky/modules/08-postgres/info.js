// Nội dung giải thích khi bấm vào module "postgres".
SHORT.postgres = 'PostgreSQL';
INFO.postgres = {
  title: 'PostgreSQL: mỗi tenant một schema, chung một database', tag: 'Đang chạy · cách ly yếu hơn Mongo',
  role: 'Đây là nơi tìm kiếm trong tài liệu: vector cho tìm theo ý nghĩa, toàn văn cho tìm theo từ khóa. Cách tách tenant ở đây khác Mongo và yếu hơn: chỉ một database, mỗi tenant một schema, và việc chọn đúng schema phụ thuộc vào một lệnh đặt ở đầu mỗi giao dịch.',
  how: [
    'Một database duy nhất, mỗi tenant một schema được tạo khi onboard.',
    'Mỗi giao dịch đặt <code>SET LOCAL search_path</code> về schema của tenant rồi mới chạy truy vấn.',
    'Cần các phần mở rộng vector, vectorscale và tìm kiếm toàn văn.',
    'Truy vấn vector nặng hơn truy vấn thường nhiều lần, nên chúng quyết định sức chứa.',
    'PgBouncer đứng trước ở chế độ giao dịch, nên lệnh DDL và migration phải đi đường riêng.',
    'Không có Row Level Security: database không tự chặn, mã phải tự giữ kỷ luật.',
  ],
  use: [
    'Tìm đoạn văn liên quan tới câu hỏi của người dùng.',
    'Tìm theo từ khóa chính xác trong tài liệu.',
    'Lưu kết quả xử lý tài liệu sau khi nạp.',
  ],
  issues: [
    ['Cách ly phụ thuộc vào một lệnh có thể không chạy', 'Mã nguồn tự cảnh báo rằng <code>SET LOCAL</code> không có tác dụng ở chế độ autocommit. Khi đó truy vấn chạy trên schema mặc định.', 'Buộc mọi truy vấn có ngữ cảnh tenant nằm trong giao dịch. Thêm bài kiểm tra chạy ở chế độ autocommit để bắt lỗi trước khi lên production. Đích đến đúng là Row Level Security.'],
    ['Truy vấn vector ăn hết sức chứa', 'Nặng hơn truy vấn thường nhiều lần, một đợt tìm kiếm dồn dập là đủ cạn pool.', 'Giới hạn số truy vấn vector đồng thời, đặt trần thời gian, và nhớ tạm kết quả tìm kiếm hay lặp lại.'],
    ['Migration chạy qua PgBouncer thì hỏng', 'Chế độ giao dịch không giữ được trạng thái phiên mà DDL cần.', 'Trỏ migration thẳng vào máy chủ chính, không qua pooler. Cấu hình đã có sẵn một địa chỉ riêng cho việc này.'],
    ['Thêm tenant là thêm schema, lâu dần rất nhiều schema', 'Mỗi tenant một schema trong cùng database.', 'Theo dõi số schema và kích thước từng cái. Dọn schema của tenant đã rời đi.'],
    ['Thiếu phần mở rộng ở một môi trường', 'Vector và tìm kiếm toàn văn phải được cài sẵn.', 'Cài vào template của database để mọi database mới thừa hưởng, thay vì cài tay từng nơi.'],
  ],
  stack: 'PostgreSQL kèm vector, vectorscale và tìm kiếm toàn văn, PgBouncer ở chế độ giao dịch, migration bằng alembic',
  live: (r) => `${fmt(r.pgQ)} truy vấn/giây, trong đó ${P.vectorShare}% là tìm kiếm vector. Sức chứa ≈ ${fmt(r.pgCap)}/giây.${r.pgOver > 1 ? ' Đang quá tải.' : ''}`,
};
