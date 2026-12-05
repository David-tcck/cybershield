SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà dmz-connectors sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'Toàn bộ thiết kế xoay quanh một câu: đầu nối không bao giờ giữ bí mật của khách. Nó xin một thông tin đăng nhập cho đúng một lời gọi, dùng xong thì bỏ. Người viết đầu nối chỉ viết bước gọi hệ thống khách, phần còn lại do nền tảng và SDK lo.',
  how: [
    'Người dùng kết nối một lần. integrations chạy OAuth bằng ứng dụng nền tảng của nó và giữ token.',
    'Mỗi lượt chat, integrations ký một token đầu nối cho mỗi kết nối đã đăng nhập: tổ chức, tenant, người, khóa đầu nối, mã kết nối, hạn 5 phút.',
    'mastra gọi cổng DMZ ở đường /mcp/<khóa> với token đó. Cổng kiểm chữ ký, bên phát, bên nhận và hạn.',
    'Đầu nối kiểm lại token, tự chứng minh bằng token tài khoản dịch vụ của nó, rồi đổi lấy token của nhà cung cấp cho đúng kết nối đó, theo RFC 8693.',
    'integrations chỉ tra kết nối trong đúng tenant mà token khai, và từ chối token không có tenant hoặc có tenant ngoài tổ chức, nên không lần đổi nào vượt qua tenant khác.',
    'Mỗi lần đổi đều được ghi log, và một kết nối đổi quá 60 lần một phút thì bị từ chối.',
    'Đầu nối gọi hệ thống khách qua proxy đi ra Squid. SDK chỉ gửi thông tin đăng nhập tới đúng nguồn gốc đã duyệt, rồi bỏ sau lời gọi.',
    'Có kiểu thứ hai: đầu nối đặt gateway bằng true thì bỏ qua bước đổi và không bao giờ cầm token của nhà cung cấp. Cổng Envoy hỏi integrations rồi tự gắn header xác thực.',
  ],
  use: [
    'Agent đọc một phiếu Jira Data Center của khách.',
    'Agent gọi một API nội bộ của khách mà không có MCP sẵn.',
  ],
  issues: [
    ['Rò bí mật của khách', 'Đây là rủi ro lớn nhất khi chạm vào hệ thống của khách.', 'Không giữ bí mật khi nghỉ, token chỉ sống 5 phút, chỉ gửi tới nguồn gốc đã duyệt, và bỏ ngay sau lời gọi.'],
    ['Vượt tenant khi đổi token', 'Một token dùng nhầm tenant sẽ mở dữ liệu của khách khác.', 'integrations chỉ tra trong đúng tenant mà token khai, và từ chối token không tenant hoặc tenant ngoài tổ chức.'],
    ['Đi ra địa chỉ không được phép', 'Một đầu nối bị lỗi có thể gọi ra bất kỳ đâu.', 'Mọi đường ra đi qua proxy, và chỉ host trong danh sách cho phép hoặc có giấy phép đi ra ngắn hạn mới mở.'],
    ['Thêm trách nhiệm vào integrations', 'Phần đổi token và OAuth nằm ở integrations.', 'Đó là việc integrations đã làm từ trước, nên không phạm mục tiêu cấm thêm trách nhiệm mới. Một bối cảnh mới thì vẫn phải thành gói riêng.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
