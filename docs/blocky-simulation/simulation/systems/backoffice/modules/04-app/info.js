SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà backoffice sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'backoffice là một máy chủ riêng vì danh tính nhân viên tách hẳn danh tính khách hàng. Toàn bộ thiết kế xoay quanh một điều: token ở lại trên máy chủ, trình duyệt chỉ cầm một mã phiên không nói lên điều gì.',
  how: [
    'Máy chủ chạy luồng OIDC code với PKCE đối với dự án Zitadel tên Blockbrain Back-office.',
    'Trình duyệt không bao giờ thấy token. Cookie __Host-backoffice_session chỉ mang một mã mờ đã ký.',
    'Token nằm ở Redis dưới khóa backoffice:session:.',
    'Mọi trang trong vỏ đều kiểm tra phiên và cổng nhân viên: đúng tổ chức gốc, có dự án Back-office trong aud, và có vai trò backoffice:* trong chính dự án đó.',
    'Phiên hết sau 30 phút không dùng, hoặc sau 12 tiếng. Token làm mới khi quá 5 phút, và cổng nhân viên chạy lại trên token mới.',
    'Mọi request không phải GET hay HEAD đều phải mang đúng Origin của chính máy chủ này.',
    'Khi triển khai, Envoy Gateway đăng nhập nhân viên trước khi request chạm tới pod, kể cả tài nguyên tĩnh và /__manifest.',
    'Một bản triển khai mà cấu hình không khai biên đó thì từ chối khởi động.',
  ],
  use: [
    'Nhân viên duyệt mô hình mới và cấp cho tenant.',
    'Nhân viên xem mức dùng của một tổ chức.',
  ],
  issues: [
    ['Nhầm danh tính nhân viên với danh tính khách', 'Dùng chung một chỗ đăng nhập là một lỗi phân quyền sẽ cho khách thấy công cụ nội bộ.', 'Tách hẳn máy chủ và tách hẳn dự án Zitadel. Hai ADR ngày 2026-10-30 ghi lại quyết định này.'],
    ['Suy giảm âm thầm khi mất biên', 'Nếu biên Envoy biến mất mà ứng dụng vẫn chạy thì cổng nhân viên chỉ còn một lớp.', 'Đã xử lý theo kiểu từ chối an toàn: cấu hình không khai biên là không khởi động.'],
    ['Phiên nằm ở Redis', 'Redis mất là mọi nhân viên bị đăng xuất.', 'Đó là đánh đổi có chủ ý. Đăng nhập lại phiền nhưng an toàn hơn giữ token ở trình duyệt.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
