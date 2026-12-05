// Nội dung giải thích khi bấm vào module "auth".
SHORT.auth = 'Zitadel';
INFO.auth = {
  title: 'Zitadel: xác thực và nội soi token', tag: 'Đang chạy · ngoài blocky',
  role: 'Định danh không nằm trong blocky. Zitadel giữ người dùng, tổ chức và vai trò. Mỗi request mang một bearer token, và blocky phải biết token đó của ai. Đây cũng là lý do log đăng nhập không có trong log của blocky: việc đăng nhập xảy ra ở Zitadel.',
  how: [
    'Token dạng JWT được kiểm chữ ký bằng JWKS, nhanh và không cần gọi mạng.',
    'JWT của Zitadel không có địa chỉ email, nên khi cần email phải gọi nội soi token qua HTTP.',
    'Mỗi tổ chức trong Zitadel tương ứng một tenant.',
    'Kết quả nội soi được nhớ tạm một lúc ngắn để không gọi Zitadel ở mọi request.',
    'Khóa API dạng <code>sk-</code> đi một đường riêng, vẫn do blocky tự nội soi.',
    'Token hỏng hoặc hết hạn bị loại ở đây, trước khi chạm vào dữ liệu của bất kỳ tenant nào.',
  ],
  use: [
    'Đăng nhập một lần rồi dùng mọi mặt tiền.',
    'Thu hồi quyền của một nhân viên vừa nghỉ việc.',
    'Cấp khóa API cho tích hợp máy với máy.',
  ],
  issues: [
    ['Zitadel chậm làm mọi request chậm theo', 'Nội soi token là một lượt gọi mạng đồng bộ nằm trên đường đi của request.', 'Nhớ tạm kết quả nội soi, và ưu tiên đường JWKS vốn không cần gọi mạng.'],
    ['Nhớ tạm quá lâu làm việc thu hồi quyền bị trễ', 'Token đã bị thu hồi vẫn còn trong bộ nhớ tạm.', 'Giữ thời gian nhớ tạm ngắn. Đây là đánh đổi giữa tốc độ và độ trễ thu hồi, phải nói rõ con số.'],
    ['Khóa sk- vẫn phải qua blocky dù mọi thứ khác đã chuyển đi', 'Đường nội soi khóa API chưa được di cư sang service mới.', 'Giữ nguyên cho tới khi có đường thay thế. Đây là một trong những thứ phải cắt trước khi tắt được blocky.'],
    ['Thiếu email trong token làm code gọi nội soi ở chỗ không ngờ', 'Lập trình viên tưởng JWT có đủ thông tin.', 'Ghi rõ trong tài liệu rằng JWT không có email, và bọc việc lấy email vào một hàm duy nhất.'],
  ],
  stack: 'Zitadel, PyJWT và JWKS, nội soi token qua HTTP Basic',
  live: (r) => `Loại ${fmt(r.unauth)} request/giây vì token hỏng hoặc hết hạn. Nhớ tạm ${P.authCache}%, nên còn ${fmt(r.introspect)}/giây thật sự gọi sang Zitadel.`,
};
