SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà integrations sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'integrations là chỗ nền tảng chạm vào thế giới bên ngoài. Nó giữ SSO, OAuth qua Nango, danh mục công cụ và năng lực, OAuth cho MCP, kho thông tin đăng nhập, cấp phát tenant, quyền lợi và SCIM. Đó là rất nhiều việc cho một package, và repo thừa nhận điều đó bằng một mục tiêu dài hạn: không thêm trách nhiệm mới vào đây nữa.',
  how: [
    'Quản lý kết nối của người dùng tới dịch vụ bên thứ ba qua OAuth và khóa API, dùng Nango làm nền.',
    'Giữ danh mục công cụ và năng lực, quyết công cụ nào bật cho tenant nào.',
    'Xử lý webhook của Nango khi trạng thái kết nối đổi.',
    'Cấp phát người dùng và nhóm từ hệ thống của khách hàng qua SCIM, đường này đọc thẳng MongoDB theo tenant của blocky.',
    'Giữ OAuth cho máy chủ MCP, và danh mục connector DMZ viết bằng Rust.',
    'Có khu quản trị riêng cho nhân viên Blockbrain, với sự kiện khi một bản connector được xuất bản, thu hồi hoặc bị từ chối.',
  ],
  use: [
    'Người dùng nối tài khoản SharePoint để agent đọc được tệp khi trả lời.',
    'Khách hàng đẩy danh sách nhân viên sang bằng SCIM.',
    'Agent gọi một API nội bộ của khách hàng qua connector DMZ.',
  ],
  issues: [
    ['Service phình thành nơi ôm đồm', 'Nó đã có sẵn token OAuth, nên việc gì cần token cũng bị đẩy vào đây.', 'Bối cảnh mới thì lập package riêng và chỉ dùng integrations qua API sẵn có. Thêm nhà cung cấp Nango hay mục danh mục thì được, thêm một loại việc mới như đồng bộ nội dung thì không.'],
    ['Tin một cờ của API bên thứ ba mà chưa kiểm thật', 'Một cờ của SharePoint trả về đúng trên gần như mọi site kể cả khi tính năng tắt, nên nhánh từ chối không bao giờ chạy và người dùng nhận lỗi 500 thô.', 'Kiểm từng trạng thái mà mã nguồn rẽ nhánh trên một tenant thật, và không để kiểm thử tự bỏ qua dựa trên chính giá trị nó cần kiểm.'],
    ['Đường SCIM phụ thuộc MongoDB của blocky', 'SCIM đọc thẳng MongoDB theo tenant của blocky, nên MongoDB phải sống tới khi có đường thay thế.', 'Dựng đường thay thế trước, chạy song song, rồi mới cắt. Đây là một trong hai chỗ cuối cùng còn dùng MongoDB trong repo.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
