SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà decision-map sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'decision-map lấy một epic viết bằng văn xuôi và biến nó thành một danh sách câu hỏi trả lời được. Giá trị không nằm ở chỗ tạo ra văn bản, mà ở chỗ buộc một việc lớn mơ hồ phải vỡ ra thành những quyết định có thể chốt.',
  how: [
    'Nhận một epic và dùng LLM tách nó thành các thách thức quyết định được.',
    'Lưu kết quả thành một bảng dùng chung trong bảng boards.',
    'Cả nhóm cùng nhìn một bản đồ, gỡ từng nút và ghi lại quyết định tại nút đó.',
    'Xác thực người dùng qua Zitadel, có đường userinfo riêng.',
    'Là công cụ nội bộ, không nằm trên đường phục vụ khách hàng.',
  ],
  use: [
    'Mở một epic mới và xem nó gồm những quyết định nào.',
    'Chốt một nút và ghi lại lý do cho người đọc sau.',
  ],
  issues: [
    ['LLM tách ra những nút không phải quyết định', 'Mô hình dễ tạo ra việc cần làm thay vì câu hỏi cần trả lời.', 'Người dùng sửa được bản đồ, và lời nhắc nên nói rõ một nút phải là thứ có thể chốt.'],
    ['Bản đồ cũ đi so với epic', 'Epic thay đổi nhưng bản đồ thì không.', 'Cho phép tạo lại bản đồ và so với bản cũ, đừng ép người dùng bắt đầu lại từ đầu.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
