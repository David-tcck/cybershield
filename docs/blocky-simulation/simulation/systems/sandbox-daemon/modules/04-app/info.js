SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà sandbox-daemon sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'Daemon này là hợp đồng mà một builder nói. Những đường gọi, thân yêu cầu và giới hạn của nó chính là thứ bộ chạy lập trình của eddy dùng hôm nay. Mọi giới hạn đều được viết ra thành số, không để mở.',
  how: [
    'Nghe ở cổng 8787 với xác thực bearer. Không có token thì /healthz chỉ trả về ok, có token mới trả đủ thông tin.',
    'Cửa tệp: đọc, liệt kê, tìm và ghi, có tham số giới hạn số byte và số kết quả.',
    'Cửa exec chạy một lệnh một lần, tối đa 5 phút và 1 MB đầu ra.',
    'Cửa shell truyền theo SSE, tối đa 30 phút và 10 MB đầu ra.',
    'Khi bật DESKTOP, có thêm cửa điều khiển màn hình: chụp màn hình, phóng, bấm, gõ, phím tắt, cuộn và vị trí con trỏ.',
    'Gõ tối đa 5000 ký tự một lần, và phím tắt trả về đúng tổ hợp đã gửi.',
    'Có đường VNC trực tiếp. Yêu cầu thường trả 426 vì nền chạy Bun, không nhìn thấy được mã HTTP của một lần bắt tay websocket hỏng.',
    'Ảnh mang sẵn Python, Node, Bun, ripgrep, git và Chromium.',
    'Đồng hồ nhàn rỗi chỉ được đẩy lên bởi người gọi đã xác thực, nên không ai giữ hộp cát sống bằng lời gọi vô danh.',
  ],
  use: [
    'Một builder chạy lệnh và sửa tệp trong hộp cát riêng của mình.',
    'Agent điều khiển một trình duyệt bên trong hộp cát.',
  ],
  issues: [
    ['Hộp cát chạy mãi không ai dùng', 'Pod nhàn rỗi vẫn tiêu tài nguyên.', 'Có đồng hồ nhàn rỗi, và chỉ người gọi đã xác thực mới đẩy được nó. Lời gọi vô danh bị bỏ qua lặng lẽ, vẫn trả 200.'],
    ['Đầu ra khổng lồ làm nghẽn', 'Một lệnh in ra hàng trăm megabyte sẽ kéo theo cả đường truyền.', 'Mọi cửa đều có trần: 1 MB cho exec, 10 MB cho shell, kèm trần thời gian.'],
    ['Thoát khỏi hộp cát', 'Mã trong đây là mã lạ.', 'Cách ly bằng gVisor, chạy dưới uid 1000 chứ không phải root, và chính sách mạng đặt ở phần khai pod chứ không trong ảnh.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
