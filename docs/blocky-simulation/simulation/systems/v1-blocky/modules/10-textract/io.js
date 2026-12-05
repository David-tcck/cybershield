// Đầu vào, đầu ra và ví dụ của module "textract". Mọi dữ liệu ví dụ là dữ liệu giả lập.
INFO.textract.io = {
  in: [
    ['Công việc nạp tài liệu', 'Kèm tên database của tenant và đường dẫn file trong kho đối tượng. Vào hàng chờ của riêng tenant đó.'],
    ['File gốc', 'PDF, Word, bản ghi âm và các định dạng được chấp nhận.'],
    ['Danh sách tenant theo gói', 'Ba tập trong Redis: premium, pro, standard. Một hệ thống khác ghi, textract chỉ đọc.'],
    ['Trần số việc chạy cùng lúc', 'Mỗi hàng đợi một trần riêng, đặt bằng cấu hình.'],
  ],
  out: [
    ['Đoạn văn kèm vector', 'Ghi vào schema Postgres của tenant.'],
    ['Văn bản đã bóc', 'Ghi vào database Mongo của tenant.'],
    ['Trạng thái xử lý', 'PENDING, RUNNING, PROCESSED, EMBEDDING. Giao diện hỏi lại để vẽ thanh tiến trình.'],
    ['Công việc hỏng', 'Rơi vào hàng đợi chết, có bộ theo dõi riêng nhặt ra.'],
  ],
  examples: [
    { title: 'Một tệp PDF được nạp vào knowledge base',
      in: `{ "job": "ingest",
  "database": "acme",
  "kb_id": "kb_12",
  "file": "s3://uploads/acme/so-tay-nhan-su.pdf",
  "mime": "application/pdf" }`,
      out: `PENDING   job nằm ở hàng chờ của tenant "acme"
RUNNING   bóc chữ, OCR 3 trang ảnh, cắt 142 đoạn
PROCESSED 142 đoạn văn ghi vào Mongo của "acme"
EMBEDDING gọi LiteLLM theo lô, vector ghi vào schema "acme"

Từ lúc này câu hỏi của người dùng mới tìm thấy tài liệu.` },
    { title: 'Ba tenant cùng tải lên, bộ chia lượt quyết định ai chạy trước',
      in: `Trần hàng chạy: 20 việc
Đang chờ: acme 500 việc, beta 3 việc, gamma 12 việc
Gói: acme = standard, beta = premium, gamma = pro
Tỉ lệ: premium 50%, pro 30%, standard 20%`,
      out: `premium  beta  được 10 suất, chỉ dùng 3
pro      gamma được 6 suất, dùng hết 6
standard acme  được 4 suất

Còn thừa 7 suất của beta, chia lại cho gói còn việc.
acme không chiếm hết hàng chạy, dù đang chờ 500 việc.` },
  ],
};
