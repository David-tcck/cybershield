SHORT.bus = 'Sự kiện';
INFO.bus = {
  title: 'Sự kiện: NATS JetStream',
  tag: 'Sự kiện',
  role: 'Việc gì không cần trả lời ngay thì đi bằng sự kiện, không gọi thẳng. Service này công bố `ai.blockbrain.iam.organisation-registered.v1`, `ai.blockbrain.iam.organisation-adopted.v1`, `ai.blockbrain.iam.organisation-suspended.v1`, `ai.blockbrain.iam.organisation-reinstated.v1`, `ai.blockbrain.iam.identity-provider-linked.v1`, `ai.blockbrain.iam.credential-refused.v1`, `ai.blockbrain.iam.organisation-provisioning-retried.v1`. Và nghe `ai.blockbrain.access.user-deactivated.v1`, `ai.blockbrain.access.membership-removed.v1`.',
  how: [
    'Công bố: `ai.blockbrain.iam.organisation-registered.v1`, `ai.blockbrain.iam.organisation-adopted.v1`, `ai.blockbrain.iam.organisation-suspended.v1`, `ai.blockbrain.iam.organisation-reinstated.v1`, `ai.blockbrain.iam.identity-provider-linked.v1`, `ai.blockbrain.iam.credential-refused.v1`, `ai.blockbrain.iam.organisation-provisioning-retried.v1`.',
    'Đăng ký nghe: `ai.blockbrain.access.user-deactivated.v1`, `ai.blockbrain.access.membership-removed.v1`.',
    'Chủ đề đặt theo dạng ai.blockbrain.<miền>.<việc>.vN, số phiên bản nằm ngay trong tên.',
    'Sự kiện xử lý hỏng rơi vào hàng đợi thư chết, chủ đề bắt đầu bằng ai.blockbrain.dlq.',
    'Người tiêu thụ phải chịu được việc nhận lại cùng một sự kiện, vì giao hàng có thể lặp.',
  ],
  use: [
    'Báo cho các bối cảnh khác rằng một việc đã xảy ra, mà không cần biết ai đang nghe.',
    'Tách việc chậm ra khỏi đường trả lời người dùng.',
    'Cho sổ kiểm toán ghi lại mà không phải gọi thẳng.',
  ],
  issues: [
    ['Sự kiện nằm im trong hàng đợi thư chết', 'Người tiêu thụ hỏng thì sự kiện vào thư chết và không ai nhìn.', 'Theo dõi số lượng trong thư chết và báo động khi tăng, đừng chỉ dựa vào log.'],
    ['Nhận lại cùng một sự kiện gây ghi trùng', 'Giao hàng có thể lặp, xử lý không chịu được lặp là dữ liệu sai.', 'Dùng khóa chống trùng khi ghi, hoặc viết xử lý sao cho chạy lại vẫn ra cùng kết quả.'],
    ['Đổi hình dạng sự kiện làm hỏng bên nghe', 'Bên nghe đọc trường cũ, bên công bố đã bỏ.', 'Tăng số phiên bản trong tên chủ đề và cho hai phiên bản chạy song song cho tới khi bên nghe chuyển hết.'],
  ],
  stack: 'NATS JetStream, @botticelli/events và @botticelli/nats.',
  live: (r) => `${fmt(r.evts)} sự kiện/giây`,
};
