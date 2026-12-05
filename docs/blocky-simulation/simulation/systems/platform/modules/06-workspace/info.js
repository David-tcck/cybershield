SHORT.workspace = 'Workspace';
INFO.workspace = {
  title: 'workspace: agent, mẫu, hiện vật',
  tag: 'Sản phẩm',
  role: 'Giữ những thứ người dùng tự định nghĩa trong sản phẩm chat lấy agent làm trung tâm: agent, mẫu dựng sẵn ở dạng chỉ đọc, hiện vật và tệp đính kèm. Khi người dùng mở một cuộc trò chuyện, đây là nơi nói agent đó là ai và được trang bị những gì.',
  how: [
    'Sở hữu định nghĩa agent phiên bản 1, và mẫu ở dạng chỉ đọc.',
    'Giữ hiện vật và tệp đính kèm sinh ra trong lúc trò chuyện.',
    'Gọi OpenFGA để biết ai được xem và sửa agent nào.',
    'Dự án và supervisor tùy biến mới là phần dành sẵn cho phiên bản 2, chưa dựng.',
    'Có khu quản trị riêng cho thư viện agent, plugin và skill dựng sẵn.',
  ],
  use: [
    'Người dựng bot tạo một agent mới từ mẫu.',
    'Chia sẻ một agent cho một nhóm trong tổ chức.',
    'Mở lại một hiện vật mà agent đã tạo ở lần trò chuyện trước.',
  ],
  issues: [
    ['Agent trỏ tới knowledge base đã xóa', 'Định nghĩa agent giữ id của knowledge base, nhưng bên kia xóa mà không ai báo lại.', 'Kiểm tra lúc đọc agent và báo rõ phần nào không còn, thay vì để agent chạy rồi hỏng giữa chừng.'],
    ['Quyền trên agent và quyền trên dữ liệu lệch nhau', 'Người dùng xem được agent nhưng không xem được knowledge base mà agent đọc.', 'Kiểm quyền ở cả hai nơi, và nói rõ trong giao diện phần nào bị thiếu.'],
    ['Mẫu dựng sẵn thiếu tài nguyên đi kèm', 'Mẫu tham chiếu tới biểu tượng hoặc skill chưa được đóng gói cùng.', 'Đóng gói tài nguyên đi kèm vào chính bản dựng và kiểm thử từng mẫu.'],
  ],
  stack: 'Hono trên Bun, Drizzle và Postgres, NATS, OpenFGA. Cổng 4242 khi chạy máy cá nhân.',
  live: (r) => `${fmt(r.rest)}/giây tới được lớp sản phẩm`,
};
