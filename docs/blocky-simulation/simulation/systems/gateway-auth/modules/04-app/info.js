SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà gateway-auth sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'Tên gọi phantom token nói đúng việc nó làm: khóa mờ của khách hàng dừng lại ở đây, và thứ đi tiếp vào trong nền tảng là một JWT ngắn hạn, có chữ ký, có thể kiểm bằng khóa công khai. Nhờ vậy không service nào phải biết khóa gốc, và không service nào phải gọi ngược về để hỏi token còn sống không.',
  how: [
    'Nhận khóa dạng sk-… rồi nhờ access phân giải xem khóa đó thuộc tổ chức nào và còn hiệu lực không.',
    'Dựng claim rồi ký bằng RS256, token có hạn rất ngắn.',
    'Công bố khóa công khai qua JWKS, nên service khác kiểm chữ ký cục bộ, không gọi lại đây.',
    'Dùng Redis để nhớ tạm kết quả phân giải, tránh hỏi access mỗi lần.',
    'Phần ký, dựng claim và kiểm nằm trong thư viện chung @botticelli/auth, service này chỉ nối chúng với HTTP, Redis và access.',
  ],
  use: [
    'Một hệ thống của khách hàng gọi API lần đầu trong ngày và cần token.',
    'Một service khởi động và tải khóa công khai để kiểm chữ ký.',
    'Thu hồi một khóa và muốn token phát ra trước đó hết tác dụng sớm.',
  ],
  issues: [
    ['Khóa bị thu hồi nhưng token cũ còn hạn', 'Token đã ký thì không rút lại được cho tới khi hết hạn.', 'Giữ hạn token thật ngắn, và kiểm lại trạng thái khóa ở đường phân giải thay vì chỉ tin bộ nhớ tạm.'],
    ['Bộ nhớ tạm giữ kết quả quá lâu', 'Phân giải khóa được nhớ tạm, nên thay đổi ở access chậm có hiệu lực.', 'Đặt thời gian sống ngắn cho bộ nhớ tạm, và xóa mục tương ứng khi có sự kiện thu hồi.'],
    ['Token hết hạn giữa một tác vụ dài', 'Tác vụ chạy lâu giữ lại token cũ rồi bị từ chối ở bước sau.', 'Lấy token mới ngay trước mỗi chặng gọi, đừng giữ qua các bước dài.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
