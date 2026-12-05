SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà public-bot-gate sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'Service này tồn tại vì một lý do: người dùng cuối ở đây là người lạ trên internet, không đăng nhập. Mọi thứ nó làm là để một trang web công khai nói chuyện được với bot mà không cầm khóa của tenant và không chạm được vào phần còn lại của nền tảng.',
  how: [
    'Nhận lời gọi từ web component nhúng trên trang web của khách.',
    'Lấy token từ Zitadel thay cho trang web, nên trang web không bao giờ cầm bí mật.',
    'Chuyển tiếp sang blocky và trả kết quả chat về.',
    'Phân tầng đường gọi, chỉ phơi tầng dành cho web component.',
    'Dùng cờ tính năng, và có kiểm thử đồng bộ ngữ cảnh cờ với các bên khác.',
    'Không có cơ sở dữ liệu riêng, nên không giữ dữ liệu người dùng cuối.',
  ],
  use: [
    'Khách truy cập trang web của một công ty và chat với bot của công ty đó mà không cần đăng nhập.',
  ],
  issues: [
    ['Bị lạm dụng vì mở công khai', 'Ai cũng gọi được, nên có người sẽ gọi liên tục để tiêu tiền của tenant.', 'Giới hạn tốc độ theo nguồn và theo bot. Hạn mức Compute Block ở analytics là lớp chặn sau cùng.'],
    ['Lộ nhiều hơn mức cần', 'Proxy dễ vô tình chuyển tiếp cả những đường không dành cho công khai.', 'Phân tầng đường gọi và chỉ phơi tầng webcomponent, có kiểm thử riêng cho ranh giới đó.'],
    ['Phụ thuộc hoàn toàn vào blocky', 'Đây là backend của web component, và backend đó là blocky.', 'Nó thuộc nhóm v1 nên nằm ngoài mục tiêu cấm kết nối mới tới blocky, nhưng nó sẽ phải chuyển khi blocky tắt.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
