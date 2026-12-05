// Tầng mô hình: trần ghi của PostgreSQL.
// Đây là giới hạn quyết định ở mục tiêu 200.000 event/giây: worker có thể thêm bao nhiêu bản cũng được,
// nhưng tất cả cùng ghi vào một database. Module 05-processor đọc P.pgcap để lấy trần thật (xem CONTEXT.md mục 5).
Object.assign(P, { pgcap: 40000 });
// 40.000 dòng/giây là GIẢ ĐỊNH THIẾT KẾ cho một máy chủ PostgreSQL ghi theo lô vào bảng phân vùng có vài chỉ mục.
// Con số thật phụ thuộc phần cứng, số chỉ mục và kích thước dòng; phải đo trước khi cam kết.
