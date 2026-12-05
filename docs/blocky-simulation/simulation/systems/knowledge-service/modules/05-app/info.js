SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà knowledge-service sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'Phần trả lời truy vấn: nhận câu hỏi, tìm theo ngữ nghĩa trong pgvector, xếp hạng lại, rồi trả về các đoạn hợp nhất kèm nguồn. Đây là đường nóng, tách hẳn với đường ống nạp tài liệu vốn chạy nền.',
  how: [
    'Nhận truy vấn kèm phạm vi knowledge base, hỏi OpenFGA xem người dùng có được đọc không.',
    'Tạo vector cho câu truy vấn qua LiteLLM rồi tìm láng giềng gần trong pgvector.',
    'Xếp hạng lại kết quả bằng mô hình cross-encoder, cũng gọi qua LiteLLM.',
    'Hợp nhất các đoạn liền nhau để câu trả lời đọc được, và kèm nguồn trích dẫn.',
    'Quản lý knowledge base, thư mục, tài liệu, đoạn và bộ ba tri thức.',
    'Mỗi tenant một database riêng, cấp phát ngay lúc chạy.',
  ],
  use: [
    'Agent tra tài liệu nội bộ để trả lời một câu hỏi.',
    'Người dùng tìm trong một knowledge base rất lớn.',
    'Hiển thị lại đúng trang tài liệu gốc kèm trích dẫn.',
  ],
  issues: [
    ['Chờ kết nối database không có trần', 'Thư viện mặc định chờ mãi khi pool cạn, và trần thời gian câu truy vấn không che việc chờ lấy kết nối.', 'Đặt trần riêng cho việc chờ kết nối. README của service ghi rõ mặc định là chờ vô hạn, và đó là lý do biến cấu hình này tồn tại.'],
    ['Tìm ra kết quả nhưng không có quyền đọc', 'Phân quyền và dữ liệu nằm ở hai chỗ, nên kết quả tìm có thể vượt quyền.', 'Lọc theo quyền trước khi trả về, đừng lọc ở phía giao diện.'],
    ['Truy vấn vector nặng hơn truy vấn thường nhiều lần', 'Tìm láng giềng gần tốn hơn một truy vấn khóa chính rất nhiều.', 'Giới hạn số kết quả lấy ra, dùng chỉ mục phù hợp, và nhớ tạm truy vấn lặp lại.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
