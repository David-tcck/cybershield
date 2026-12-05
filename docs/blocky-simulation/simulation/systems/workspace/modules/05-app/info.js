SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà workspace sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'workspace sở hữu những thứ người dùng tự tạo ra trong sản phẩm: agent (phiên bản 1), mẫu dựng sẵn ở dạng chỉ đọc, hiện vật và tệp đính kèm. Dự án và supervisor tùy biến là phần dành sẵn cho phiên bản 2, chưa dựng. Nó cũng giữ thư viện agent, skill và plugin mà nhân viên Blockbrain xuất bản.',
  how: [
    'Giữ định nghĩa agent: tên, hướng dẫn, công cụ được bật, knowledge base gắn kèm.',
    'Giữ mẫu dựng sẵn ở dạng chỉ đọc, người dùng tạo agent mới từ mẫu.',
    'Giữ hiện vật và tệp đính kèm sinh ra trong lúc trò chuyện, để mở lại sau.',
    'Hỏi OpenFGA ai được xem và sửa agent nào.',
    'Có khu quản trị riêng cho thư viện agent, skill và plugin dựng sẵn, cùng sự kiện khi một bản được xuất bản hoặc thu hồi.',
    'Dự án và supervisor tùy biến mới là phần dành sẵn cho phiên bản 2.',
  ],
  use: [
    'Người dựng bot tạo một agent mới từ mẫu rồi gắn knowledge base.',
    'Chia sẻ một agent cho một nhóm trong tổ chức.',
    'Mở lại một hiện vật mà agent đã tạo ở lần trò chuyện trước.',
  ],
  issues: [
    ['Agent trỏ tới knowledge base đã xóa', 'Định nghĩa agent giữ mã của knowledge base, bên kia xóa mà không ai báo lại.', 'Kiểm lúc đọc agent và nói rõ phần nào không còn, thay vì để agent chạy rồi hỏng giữa chừng.'],
    ['Quyền trên agent và quyền trên dữ liệu lệch nhau', 'Người dùng xem được agent nhưng không xem được knowledge base mà agent đọc.', 'Kiểm quyền ở cả hai nơi và nói rõ trong giao diện phần nào bị thiếu.'],
    ['Mẫu dựng sẵn thiếu tài nguyên đi kèm', 'Mẫu tham chiếu tới biểu tượng hoặc skill chưa được đóng gói cùng bản dựng.', 'Đóng gói tài nguyên đi kèm vào chính bản dựng, và kiểm thử từng mẫu một.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
