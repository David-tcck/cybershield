// Nội dung giải thích khi bấm vào module "client": tên ngắn (SHORT) và bảng chi tiết (INFO).
SHORT.client = 'Người dùng';
INFO.client = {
  title: 'Người dùng và các mặt tiền gọi vào blocky', tag: 'Đang chạy · nhiều loại client',
  role: 'blocky không chỉ phục vụ một giao diện. Cùng một API được gọi từ web app v1, từ web component nhúng trong trang của khách hàng, từ bốn add-in Office, và từ ứng dụng di động. Mỗi loại client giữ một hợp đồng riêng và không thể cập nhật cùng lúc với backend.',
  how: [
    'v1-frontend là web app Next.js, mặt tiền chính của sản phẩm.',
    'Web component <code>&lt;blockbrain-main&gt;</code> chạy trong trang của chính khách hàng, gọi qua public-bot-gate.',
    'Add-in Excel, Word, PowerPoint, Outlook gọi thẳng API và được cài theo bản đã ghim, nên một bản cũ vẫn gọi mãi.',
    'Ứng dụng di động đọc cả hai thế hệ luồng SSE của blocky.',
    'Mỗi request mang một bearer token của Zitadel và một tenant ngầm định theo tên miền.',
    'Client không bao giờ tự chọn tenant: máy chủ suy ra từ token, client gửi gì cũng không được tin.',
  ],
  use: [
    'Người dùng hỏi bot một câu và nhận câu trả lời có trích dẫn nguồn.',
    'Nhân viên tải tài liệu lên knowledge base từ web app.',
    'Khách hàng nhúng widget chat vào trang chủ của họ.',
  ],
  issues: [
    ['Đổi tên một sự kiện SSE làm client ngoài repo đứng im', 'Client gắn một hàm xử lý cho mỗi tên sự kiện. Đổi tên thì không lỗi, nó chỉ ngừng phản ứng.', 'Phát tên mới song song tên cũ cho tới khi mọi client đã lên bản mới. Có bài kiểm tra hợp đồng giữ danh sách tên sự kiện.'],
    ['Add-in đã ghim bản cũ vẫn gọi API theo cách cũ', 'Người quản trị cài theo đường dẫn phiên bản cố định, bản vá không tới được họ.', 'Chỉ thay đổi theo hướng cộng thêm. Trường mới để tùy chọn, không đổi nghĩa trường cũ.'],
    ['Nhiều client cùng mở luồng SSE làm tốn kết nối', 'Mỗi tab mở một kết nối giữ lâu.', 'Đặt trần số kết nối mỗi người dùng, đóng luồng khi tab ẩn.'],
  ],
  stack: 'Next.js (v1-frontend), Lit web component, add-in Office, React Native, bearer token của Zitadel',
  live: (r) => `${fmt(r.inn)} request/giây đang vào cụm từ ${nf.format(P.tenants)} tenant.${P.hot > 0 ? ` Trong đó ${P.hot}% đến từ một tenant duy nhất.` : ''}`,
};
