SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà data-keys sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'data-keys giữ khóa dữ liệu theo từng chủ thể, và nó cố tình chỉ trả lời một câu: khóa này có tồn tại không, và được giao cho ai. Service nào niêm phong một trường cá nhân thì xin khóa ở đây. Việc quyết cái gì đáng niêm phong, ai được đọc, hay có được xóa hay không đều nằm ở nơi khác.',
  how: [
    'Tạo khóa cho một chủ thể khi lần đầu cần niêm phong dữ liệu của người đó.',
    'Giao khóa cho bên được phép, và chỉ cho bên được phép.',
    'Lên lịch hủy khóa, và cho hủy lịch đó trước khi tới hạn.',
    'Hủy khóa là cách thực thi quyền xóa: không còn khóa thì dữ liệu đã niêm phong vĩnh viễn không đọc lại được.',
    'Có khóa theo phân vùng bên cạnh khóa theo chủ thể, nên hủy được cả một phân vùng.',
    'Công bố sự kiện cho mọi bước trong vòng đời khóa, để sổ kiểm toán ghi lại.',
  ],
  use: [
    'Niêm phong một trường cá nhân trong một bản ghi.',
    'Thực thi quyền xóa dữ liệu bằng cách hủy khóa của một chủ thể.',
    'Hủy một lịch hủy khóa khi yêu cầu xóa bị rút lại.',
  ],
  issues: [
    ['Hủy khóa trong khi vẫn còn bản ghi cần đọc', 'Hủy khóa là không lấy lại được, nên hủy sai là mất dữ liệu vĩnh viễn.', 'Tách rõ việc hủy khóa với việc xóa bản ghi, dùng lịch hủy có thể hủy bỏ, và ghi dấu kiểm toán cho mỗi lần hủy.'],
    ['Khóa giao cho bên không đủ quyền', 'Giao khóa cho sai bên là phá toàn bộ ý nghĩa của việc niêm phong.', 'Chỉ giao cho bên gọi đã xác thực và đúng chủ thể, và ghi lại mỗi lần giao.'],
    ['Lịch hủy chạy trong lúc hệ thống đang lưu giữ vì lý do pháp lý', 'Yêu cầu xóa và yêu cầu lưu giữ có thể mâu thuẫn.', 'Cho phép hủy lịch, và để bối cảnh khác quyết việc lưu giữ chứ không tự quyết ở đây.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
