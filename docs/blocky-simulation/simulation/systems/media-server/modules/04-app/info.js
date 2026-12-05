SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà media-server sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'media-server đứng giữa người dùng và kho đối tượng. Nó cấp một phiên truy cập cho một người dùng với một tài nguyên, rồi phục vụ nội dung theo cookie của phiên đó. Nhờ vậy trình duyệt không bao giờ cầm thông tin đăng nhập của kho đối tượng, và quyền được kiểm ở mỗi lần phục vụ.',
  how: [
    'Cấp phiên truy cập cho một người dùng với một tài nguyên cụ thể.',
    'Kiểm phiên rồi phục vụ nội dung theo cookie, nên trình duyệt không cầm khóa của kho đối tượng.',
    'Có đường truyền tệp riêng cho việc tải lên nhiều phần.',
    'Công bố sự kiện khi một đối tượng đã được lưu.',
    'Vẫn dùng hàm nội soi khóa API của blocky cho khóa dạng sk-…, nên đây là một phụ thuộc còn sống vào phiên bản 1.',
  ],
  use: [
    'Hiện một trang tài liệu gốc kèm trích dẫn trong câu trả lời của agent.',
    'Tải lên một tệp lớn bằng nhiều phần.',
    'Phục vụ ảnh đính kèm trong cuộc trò chuyện.',
  ],
  issues: [
    ['Khóa API phiên bản 1 phụ thuộc blocky', 'Hàm nội soi khóa sk-… nằm ở blocky, nên cắt blocky là mọi khóa API phiên bản 1 ngừng xác thực được.', 'Chuyển sang gateway-auth trước, giữ hai đường song song, chỉ cắt khi đã hết người gọi. Đây là một trong những phụ thuộc còn sống được liệt kê trong quy tắc atrio-v1-safety.'],
    ['Phiên hết hạn giữa lúc đang xem', 'Phiên ngắn hạn, người dùng mở tài liệu lâu thì ảnh hỏng giữa chừng.', 'Gia hạn phiên khi còn hoạt động, và báo lỗi rõ ràng để giao diện xin phiên mới.'],
    ['Tệp rất lớn đi qua bộ nhớ', 'Phục vụ tệp lớn mà tải hết vào bộ nhớ là cách nhanh nhất làm chết bản chạy.', 'Truyền theo dòng thay vì tải hết, và đặt trần cho kích thước mỗi phần.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
