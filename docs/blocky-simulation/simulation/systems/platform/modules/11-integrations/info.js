SHORT.integrations = 'Kết nối';
INFO.integrations = {
  title: 'Kết nối: integrations và external-connections',
  tag: 'Bên ngoài',
  role: 'Chỗ nền tảng chạm vào hệ thống của bên thứ ba. integrations lo đăng nhập một lần, OAuth qua Nango, danh mục công cụ và năng lực, OAuth cho MCP, kho chứa thông tin đăng nhập, cấp phát tenant, quyền lợi và SCIM. external-connections giữ quyền truy cập vào hệ thống bên ngoài và vòng đời của token.',
  how: [
    'integrations đã ôm rất nhiều việc, nên repo đặt quy tắc không thêm trách nhiệm mới vào nó.',
    'Thêm một nhà cung cấp Nango hay một mục trong danh mục thì được, thêm một loại việc mới như đồng bộ nội dung thì không.',
    'external-connections thay phần xác thực và vòng đời token mà trước đây Nango lo.',
    'Vẫn đọc MongoDB theo tenant của blocky cho đường SCIM, nên cấp phát người dùng cho khách hàng đang chạy phụ thuộc vào đó.',
    'Các connector DMZ là máy chủ MCP viết bằng Rust, dùng để với tới hệ thống nằm trong mạng của khách hàng.',
  ],
  use: [
    'Nối tài khoản SharePoint của người dùng để agent đọc được tệp trong lúc trả lời.',
    'Cấp phát người dùng từ hệ thống nhân sự của khách hàng qua SCIM.',
    'Cho agent gọi một API nội bộ của khách hàng qua connector DMZ.',
  ],
  issues: [
    ['integrations phình thành service ôm đồm', 'Nó đã có sẵn token OAuth nên việc gì cần token cũng bị đẩy vào đây.', 'Bối cảnh mới thì lập package riêng và chỉ dùng integrations qua API sẵn có. Đây là một mục tiêu dài hạn đã chốt của repo.'],
    ['Tin vào một cờ của API bên thứ ba mà chưa kiểm thật', 'Một cờ của SharePoint có giá trị đúng trên gần như mọi site, kể cả khi tính năng tắt, nên nhánh từ chối không bao giờ chạy và người dùng nhận lỗi 500 thô.', 'Kiểm từng trạng thái mà mã nguồn rẽ nhánh trên một tenant thật, và không bao giờ cho kiểm thử tự bỏ qua dựa trên chính giá trị nó cần kiểm.'],
    ['Phụ thuộc MongoDB của blocky cho SCIM', 'Đường SCIM đọc thẳng MongoDB theo tenant của blocky, nên MongoDB phải sống tới khi có đường thay thế.', 'Dựng đường thay thế trước, chạy song song, rồi mới cắt.'],
  ],
  stack: 'integrations là Hono trên Bun với Postgres và MongoDB, cổng 8787. external-connections theo kiến trúc bounded context đóng, cổng 4084. Nango chạy riêng, cổng 3003 khi chạy máy cá nhân. Connector DMZ viết bằng Rust.',
  live: (r) => `${fmt(r.conn)} lượt gọi ra ngoài/giây`,
};
