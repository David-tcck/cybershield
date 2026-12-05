SHORT.auth = 'Xác thực';
INFO.auth = {
  title: 'Xác thực: kiểm token và dựng bối cảnh người dùng',
  tag: 'Danh tính',
  role: 'Trả lời câu hỏi người gọi là ai, trước khi bất cứ logic nghiệp vụ nào chạy. Dùng thư viện dùng chung @botticelli/auth, không service nào tự viết lại phần này.',
  how: [
    'Nhận diện loại token: khóa sk-… thì đi đường khóa API, JWT thì kiểm chữ ký, còn lại thì nội soi.',
    'Phantom token do gateway-auth ký bằng RS256, kiểm bằng khóa công khai nên không phải gọi lại ai.',
    'Dựng bối cảnh người dùng từ claim: userId, orgId và vai trò.',
    'Vai trò lấy đúng giá trị trong enum dùng chung, không viết lại thành chuỗi.',
    'Thư viện dùng chung là bắt buộc, đây là quy tắc ghi trong CLAUDE.md của repo.',
  ],
  use: [
    'Một người dùng đã đăng nhập gọi API bằng JWT.',
    'Một hệ thống gọi máy sang máy bằng khóa sk-… đã đổi sang phantom token.',
    'Một tác vụ nền gọi vào, không có người dùng nào đứng sau.',
  ],
  issues: [
    ['Tự viết lại phần kiểm token', 'Mỗi service kiểm một kiểu nên hành vi bảo mật lệch nhau và khó sửa đồng loạt.', 'Dùng @botticelli/auth. Có thể bọc thêm log của riêng service, nhưng phần lõi phải là thư viện chung.'],
    ['Tác vụ nền không có vai trò người dùng', 'Không có người dùng nào đứng sau, nên chốt chặn theo vai trò luôn từ chối.', 'Gửi đúng bối cảnh đang có và không bịa ra vai trò. Chốt chặn nào cần chạy cho cả đường không người thì đừng ràng theo vai trò.'],
    ['Token hết hạn giữa một tác vụ dài', 'Phantom token rất ngắn hạn.', 'Lấy token mới ngay trước mỗi chặng gọi, đừng giữ lại qua các bước dài.'],
  ],
  stack: '@botticelli/auth, Zitadel, gateway-auth. Khóa công khai lấy qua JWKS.',
  live: (r) => `${fmt(r.unauth)}/giây bị loại vì token hỏng`,
};
