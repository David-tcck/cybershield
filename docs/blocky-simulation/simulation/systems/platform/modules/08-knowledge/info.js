SHORT.knowledge = 'Tri thức';
INFO.knowledge = {
  title: 'Tri thức: knowledge-service, files, media-server',
  tag: 'Tri thức',
  role: 'Biến tài liệu thành thứ agent tra được, rồi phục vụ lại nội dung gốc một cách an toàn. knowledge-service nhận tệp, chạy qua một đường ống bền mười một chặng rồi lưu vector vào Postgres. files giữ tệp và quyết định đọc có an toàn không. media-server phục vụ nội dung từ kho đối tượng theo phiên có kiểm soát.',
  how: [
    'knowledge-service nhận tệp rồi chạy đường ống mười một chặng, dùng Restate để chặng nào hỏng thì chạy lại đúng chặng đó.',
    'Kết quả là các đoạn chữ cùng vector, lưu trong Postgres với pgvector.',
    'Khi agent hỏi, service tìm theo ngữ nghĩa rồi trả về các đoạn hợp nhất.',
    'files chỉ lưu tệp và quyết định đọc có an toàn không, nó không hiểu nội dung bên trong.',
    'Việc tách đoạn và lập chỉ mục thuộc về knowledge-service, còn ai được đọc thì do media-server và OpenFGA quyết.',
    'media-server cấp phiên truy cập rồi phục vụ nội dung theo cookie, và vẫn dùng hàm nội soi khóa API của blocky cho khóa sk-…',
  ],
  use: [
    'Tải một bộ tài liệu nội bộ lên rồi hỏi agent dựa trên đó.',
    'Tìm theo ngữ nghĩa trong một knowledge base rất lớn.',
    'Phục vụ lại một trang tài liệu gốc kèm trích dẫn.',
  ],
  issues: [
    ['Tệp rất lớn làm cạn bộ nhớ', 'Đường tải lên nhiều phần đi vòng qua giới hạn 100 MB của Cloudflare, mà bên trong lại tải nguyên tệp xuống bộ nhớ.', 'Giữ lại các giới hạn mà phiên bản 1 đã đặt: loại tệp cho phép, trần dung lượng theo vai trò, trần riêng cho âm thanh và video. Đây chính là ca mà quy tắc prior-art-guard-rails của repo ghi lại.'],
    ['Một chặng của đường ống hỏng giữa chừng', 'Nạp tài liệu là việc dài nhiều bước, hỏng ở giữa thì không biết nên chạy lại từ đâu.', 'Dùng Restate để mỗi chặng bền và chạy lại được, thay vì chạy lại cả đường ống.'],
    ['Khóa API của phiên bản 1 phụ thuộc blocky', 'media-server nội soi khóa sk-… qua blocky, nên cắt blocky là mọi khóa API ngừng chạy.', 'Chuyển sang gateway-auth trước, giữ hai đường song song, chỉ cắt khi đã hết người gọi.'],
  ],
  stack: 'knowledge-service là Hono trên Bun với Restate và Postgres kèm pgvector, cổng 4060. files và media-server cũng Hono trên Bun, cổng 4092 và 8123. Kho đối tượng dùng S3, chạy máy cá nhân thì dùng MinIO.',
  live: (r) => `${fmt(r.kbQ)} lượt tra tri thức/giây`,
};
