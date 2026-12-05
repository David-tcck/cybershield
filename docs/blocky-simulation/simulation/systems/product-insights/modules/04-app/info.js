SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà product-insights sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'product-insights trả lời câu hỏi người ta dùng sản phẩm ra sao, mà không được biết người đó là ai. Nó nhận sự kiện, kiểm tra sự kiện đó thật sự đến từ phiên bản 2, đổi danh tính thành bí danh cố định, rồi gửi tới công cụ phân tích bên ngoài.',
  how: [
    'Chỉ ghi hoạt động phiên bản 2. Một sự kiện nói v1 hoặc không nói gì thì được xác nhận rồi bỏ.',
    'Một sự kiện khai nền tảng ngoài hợp đồng của bên công bố thì trượt lược đồ và vào hàng thư chết.',
    'Mọi phản ứng mới gọi isFromV2 trước tiên, và bên công bố phải khai nền tảng trước.',
    'Đặt bí danh cố định cho mỗi người bằng HMAC-SHA256 của tổ chức và người đó.',
    'Khóa HMAC là khóa riêng, chỉ service này giữ, không nằm chung với khóa khác.',
    'Bí danh đó là mã hồ sơ ở OpenPanel. Mixpanel không bao giờ nhận bí danh, cũng không nhận phiên.',
    'Có danh mục khai báo sẵn cho sản phẩm, đầu nối, phần tử giao diện và tuyến trang.',
    'Chạy hai vai trò trong cùng một mã: vai trò api và vai trò worker.',
  ],
  use: [
    'Đếm có bao nhiêu người thật sự dùng một tính năng mới trong tuần đầu.',
    'Xem luồng người dùng đi qua những màn hình nào.',
    'Phân biệt hoạt động phiên bản 2 với hoạt động v1 còn lại.',
  ],
  issues: [
    ['Bí danh cố định nên khó xóa theo yêu cầu', 'Bí danh là vĩnh viễn, nên quyền được xóa dữ liệu còn một khoảng trống đang mở.', 'Khoảng trống đó được ghi rõ trong ADR 2026-11-30, và prod chờ ký duyệt của DPO ở PDEV-15049.'],
    ['Lọt một sự kiện v1 vào kho phân tích', 'Chỉ cần một bên công bố quên khai nền tảng là dữ liệu lẫn.', 'Mặc định là bỏ: không khai nền tảng thì không ghi. Có kiểm thử đối chiếu giữa NATS và biểu đồ.'],
    ['Gửi quá nhiều ra công cụ bên ngoài', 'OpenPanel và Mixpanel đều có hạn mức và đều có độ trễ.', 'Gom lô ở worker và chấp nhận gửi trễ, vì phân tích sản phẩm không cần tức thì.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
