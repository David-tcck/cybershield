// Đầu vào, đầu ra và ví dụ của module "postgres". Mọi dữ liệu ví dụ là dữ liệu giả lập.
INFO.postgres.io = {
  in: [
    ['Tên schema của tenant', 'Lấy từ ngữ cảnh request, đặt vào <code>search_path</code>.'],
    ['Vector của câu hỏi', 'Dùng để tìm đoạn văn gần nghĩa nhất.'],
    ['Từ khóa cho tìm kiếm toàn văn', 'Dùng song song với tìm theo ý nghĩa.'],
  ],
  out: [
    ['Danh sách đoạn văn liên quan', 'Kèm điểm số và mã tài liệu.'],
    ['Lỗi hết thời gian chờ', 'Khi truy vấn vector dồn quá nhiều.'],
  ],
  examples: [
    { title: 'Một lượt tìm kiếm trong schema của tenant',
      in: `BEGIN;
SET LOCAL search_path TO acme, public;
SELECT doc_id, chunk_id, content
  FROM chunks
 ORDER BY embedding <-> $1
 LIMIT 8;
COMMIT;`,
      out: `8 đoạn văn, chỉ từ schema "acme"

Nếu lệnh SET LOCAL không chạy (ví dụ ở chế độ autocommit),
truy vấn rơi về schema mặc định và trả về SAI dữ liệu.
Đây là rủi ro mà chính mã nguồn đã ghi chú.` },
  ],
};
