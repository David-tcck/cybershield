SHORT.client = 'Mặt tiền';
INFO.client = {
  title: 'Mặt tiền: web, back-office, add-in, web component',
  tag: 'Người dùng',
  role: 'Chỗ người dùng thật sự gõ câu hỏi và tải tài liệu lên. Trong repo có nhiều mặt tiền khác nhau cùng gọi vào một nền tảng: frontend (React Router 7) cho khách hàng, backoffice cho nhân viên Blockbrain, v1-frontend (Next.js) cho nền tảng cũ, các add-in Office và SharePoint, cùng web component nhúng vào trang web của khách qua public-bot-gate.',
  how: [
    'frontend là ứng dụng React Router 7 chạy trên Bun, dựng cả phía máy chủ, cổng 5173 khi chạy máy cá nhân.',
    'backoffice là host riêng cho nhân viên, đăng nhập OIDC với PKCE, token nằm ở Redis chứ không xuống trình duyệt.',
    'Các add-in Office (Word, Excel, PowerPoint, Outlook, OneNote) và phần mở rộng SharePoint gọi cùng API như web.',
    'Web component nhúng vào trang khách hàng đi qua public-bot-gate, không nói chuyện thẳng với các service bên trong.',
    'Mọi mặt tiền đều gửi kèm token của người dùng, không có mặt tiền nào tự gọi database.',
  ],
  use: [
    'Nhân viên của một khách hàng hỏi chatbot một câu dựa trên tài liệu nội bộ.',
    'Người dựng bot tải tài liệu lên knowledge base rồi chỉnh cấu hình agent.',
    'Nhân viên Blockbrain mở back-office để xem và sửa cấu hình của một tenant.',
    'Người dùng cuối bấm vào widget trên website công khai của khách hàng.',
  ],
  issues: [
    ['Mỗi mặt tiền tự suy ra tenant một kiểu', 'Chuỗi tenant được dựng ở nhiều chỗ khác nhau, ứng dụng chính và provider của web component không dùng chung một hàm.', 'Gom về một hàm duy nhất mỗi phía, rồi thêm kiểm thử so khớp hai phía. Quy tắc feature-flag-parity trong repo nói rõ điều này.'],
    ['Cờ tính năng lệch giữa mặt tiền và backend', 'Mặt tiền hỏi cờ với bối cảnh khác backend, nên giao diện bật mà API lại từ chối.', 'Mọi phía gửi đủ tenant và vai trò người dùng khi hỏi cờ, và kiểm thử cả hai nhánh bật tắt.'],
    ['Thêm dấu gạch chéo cuối URL là 404', 'Hono không khớp đường dẫn có dấu gạch chéo thừa, nên gọi /tenants/ trả về 404 trong khi /tenants thì chạy.', 'Bỏ dấu gạch chéo trước phần truy vấn khi dựng URL ở mặt tiền.'],
  ],
  stack: 'React Router 7, Vite, TailwindCSS, Next.js (v1-frontend), Office.js, Lit (web component). Chạy trên Bun, đóng gói bằng Docker, điều phối bằng moonrepo.',
  live: (r) => `${fmt(r.inn)} request/giây đi vào nền tảng`,
};
