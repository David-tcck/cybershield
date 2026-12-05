SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà notification-hub sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'notification-hub là chỗ duy nhất biết cách gửi một thông điệp ra ngoài cho người thật. Nó không quyết định khi nào nên gửi, việc đó thuộc về bên gọi. Nó chỉ lo mẫu email, nhà cung cấp gửi, và việc tra ra địa chỉ của người nhận.',
  how: [
    'Nhận yêu cầu gửi qua gRPC ở cổng 50051. Đây là service duy nhất trong repo vào bằng gRPC.',
    'Gửi email qua Mailjet với mẫu của Mailjet, hoặc qua SMTP khi cần.',
    'Có module thông báo lưu trữ cho Knowledge Bot của blocky.',
    'Nhận webhook của Zitadel cho các sự kiện danh tính.',
    'Đọc thẳng MongoDB của blocky theo từng tenant, collection mapping_user, bằng pymongo, để tra người nhận.',
    'Đó là một trong hai chỗ còn đọc trực tiếp Mongo của blocky, và nếu cắt thì email cảnh báo không gửi tới ai mà cũng không báo lỗi.',
  ],
  use: [
    'Gửi email cảnh báo khi một người sắp chạm hạn mức Compute Block.',
    'Thông báo cho người dùng khi tài liệu của họ đã xử lý xong.',
  ],
  issues: [
    ['Email đi vào hư không mà không ai biết', 'Nếu tra mapping_user không ra ai thì không có người nhận, và việc đó im lặng.', 'Ghi log rõ khi danh sách người nhận rỗng, và đếm số lần đó như một chỉ số.'],
    ['Nhà cung cấp email giới hạn tốc độ', 'Mailjet có hạn mức, gửi dồn một lúc là bị chặn.', 'Xếp hàng và gửi đều tay, chấp nhận trễ. Thông báo chậm vẫn tốt hơn thông báo mất.'],
    ['Phụ thuộc Mongo của blocky', 'blocky đã ngừng phát triển, nhưng đây vẫn đọc thẳng cơ sở dữ liệu của nó.', 'Cần nguồn người nhận riêng trước khi tắt được blocky. Quy tắc atrio-v1-safety liệt kê chỗ này.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
