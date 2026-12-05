SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà ppt-template-management sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'Service này trả lời câu hỏi bản trình chiếu của tổ chức này phải trông thế nào. Nó giữ tệp mẫu, và quan trọng hơn là giữ bộ quy tắc thiết kế rút ra từ mẫu, vì agent cần quy tắc chứ không đọc được tệp mẫu.',
  how: [
    'Giữ quy tắc thiết kế theo tổ chức trong bảng template_org_design_rules.',
    'Đánh địa chỉ theo nội dung, nên cùng một tệp không lưu hai lần.',
    'Dùng ETag cho việc đọc, nên bên gọi không tải lại thứ chưa đổi.',
    'Tải tệp lên media-server theo kiểu nhiều phần, không tự giữ tệp.',
    'Phân tầng đường gọi: tầng internal dành cho service khác, không phơi ra ngoài.',
    'Có cờ đánh dấu bản trình chiếu gốc, phân biệt với bản agent sinh ra.',
    'Dùng token máy với máy để gọi ra ngoài.',
  ],
  use: [
    'Agent dựng bản trình chiếu theo đúng màu và phông của tổ chức.',
    'Quản trị nạp mẫu mới cho tổ chức.',
  ],
  issues: [
    ['Quy tắc rút ra không khớp mẫu thật', 'Mẫu đổi nhưng quy tắc giữ nguyên là bản sinh ra lệch thương hiệu.', 'Buộc quy tắc gắn với địa chỉ nội dung của mẫu, mẫu đổi thì quy tắc phải rút lại.'],
    ['Tệp mẫu lớn làm nghẽn', 'Tệp trình chiếu có thể rất nặng.', 'Đã dùng tải lên nhiều phần qua media-server. Cần giữ giới hạn kích thước, theo bài học ở quy tắc prior-art-guard-rails.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
