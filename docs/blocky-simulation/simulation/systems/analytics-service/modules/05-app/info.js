SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà analytics-service sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'analytics-service biến các sự kiện đã đo thành hai thứ: số liệu tra được, và một hạn mức có hiệu lực. Compute Block là đơn vị hạn mức theo người dùng, nên service này không chỉ ghi chép mà còn thật sự chặn khi một người dùng vượt mức.',
  how: [
    'Tiêu thụ sự kiện mức dùng từ NATS JetStream, không bắt ai gọi thẳng vào đây.',
    'Lưu vào Postgres rồi dựng mô hình đọc cho việc tra cứu nhanh.',
    'Giữ bảng giá mô hình và thiết lập giá, nên quy đổi được token thành chi phí.',
    'Áp hạn mức Compute Block theo người dùng, theo bot, theo khóa API và theo trung tâm chi phí.',
    'Gửi cảnh báo qua notification-hub khi gần chạm hạn mức.',
    'Có đường sửa số liệu, vì sự kiện đã ghi đôi khi cần đính chính.',
    'Vẫn gọi blocky để lấy tên người dùng, miền tenant và nhóm, trong đó hai đường là loại từ chối an toàn nên blocky chết là không lưu được người nhận cảnh báo.',
  ],
  use: [
    'Xem một tenant đang tiêu bao nhiêu token và tốn bao nhiêu tiền.',
    'Chặn một người dùng đã vượt hạn mức Compute Block.',
    'Cảnh báo quản trị khi một bot sắp chạm hạn mức.',
  ],
  issues: [
    ['Sự kiện tới nhiều lần làm số liệu phồng', 'NATS giao hàng có thể lặp, cộng dồn hai lần là sai số liệu và sai cả hạn mức.', 'Dùng khóa chống trùng khi ghi, và viết xử lý sao cho chạy lại vẫn ra cùng kết quả.'],
    ['Hạn mức áp trễ hơn mức dùng thật', 'Sự kiện đi qua xe buýt nên luôn có độ trễ, người dùng có thể vượt một chút trước khi bị chặn.', 'Chấp nhận một khoảng vượt nhỏ và nói rõ trong thiết kế, hoặc kiểm trước ở đường nóng với số liệu gần đúng.'],
    ['Phụ thuộc từ chối an toàn vào blocky', 'Hai đường xác thực người nhận cảnh báo và nhóm quản lý trả 502 khi blocky không với tới được, chứ không suy giảm.', 'Dựng đường riêng cho phiên bản 2 trước. Đây là hai trong số ít chỗ từ chối an toàn được liệt kê trong quy tắc atrio-v1-safety.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
