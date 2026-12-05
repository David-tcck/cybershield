SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà external-connections sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'Bối cảnh này sở hữu một quyết định duy nhất: tổ chức này có đang giữ một quyền truy cập dùng được vào hệ thống bên ngoài kia không, và được làm gì để giữ cho nó dùng được. Nó thay phần xác thực và vòng đời token mà trước đây Nango lo, theo PDEV-9051 trong epic PDEV-8087.',
  how: [
    'Giữ trạng thái của từng kết nối: đã cấp quyền, đang bật, đã tắt, đã thu hồi, cần cấp quyền lại.',
    'Làm mới token trước khi hết hạn, và công bố sự kiện khi cần người cấp quyền lại.',
    'Theo dõi ai là người đã đồng ý, và công bố sự kiện khi người đó rời tổ chức.',
    'Cho phép trỏ lại đăng ký client sang một ứng dụng OAuth khác mà không mất kết nối.',
    'Theo kiến trúc bounded context đóng, hợp đồng sự kiện nằm trong contracts.',
  ],
  use: [
    'Giữ kết nối SharePoint của một tổ chức luôn dùng được mà không phải bắt người dùng đăng nhập lại mỗi ngày.',
    'Tắt một kết nối khi hợp đồng với nhà cung cấp kết thúc.',
    'Phát hiện người đã đồng ý rời công ty, và xin đồng ý lại từ người khác.',
  ],
  issues: [
    ['Người đồng ý rời tổ chức', 'Quyền truy cập gắn với một người, người đó nghỉ thì quyền thành mồ côi.', 'Công bố sự kiện consenter-removed và yêu cầu một người khác cấp quyền lại, đừng để kết nối chết âm thầm.'],
    ['Token hết hạn giữa một tác vụ', 'Token của bên thứ ba có hạn riêng, không theo hạn của nền tảng.', 'Làm mới trước khi hết hạn, và nếu không làm mới được thì công bố sự kiện cần cấp quyền lại.'],
    ['Thu hồi ở phía nhà cung cấp mà nền tảng chưa biết', 'Người quản trị bên khách hàng gỡ ứng dụng, nền tảng chỉ biết khi gọi và bị từ chối.', 'Đánh dấu kết nối cần cấp quyền lại ngay lần gọi đầu bị từ chối, và báo cho người dùng.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
