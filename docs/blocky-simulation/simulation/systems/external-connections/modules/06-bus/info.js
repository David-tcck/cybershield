SHORT.bus = 'Sự kiện';
INFO.bus = {
  title: 'Sự kiện: NATS JetStream',
  tag: 'Sự kiện',
  role: 'Việc gì không cần trả lời ngay thì đi bằng sự kiện, không gọi thẳng. Service này công bố `ai.blockbrain.external-connections.connection-authorized.v1`, `ai.blockbrain.external-connections.connection-enabled.v1`, `ai.blockbrain.external-connections.connection-disabled.v1`, `ai.blockbrain.external-connections.connection-revoked.v1`, `ai.blockbrain.external-connections.connection-needs-reauth.v1`, `ai.blockbrain.external-connections.consenter-removed.v1`, `ai.blockbrain.external-connections.registration-client-repointed.v1`. Và nghe `ai.blockbrain.events.published-digest.v1`.',
  how: [
    'Công bố: `ai.blockbrain.external-connections.connection-authorized.v1`, `ai.blockbrain.external-connections.connection-enabled.v1`, `ai.blockbrain.external-connections.connection-disabled.v1`, `ai.blockbrain.external-connections.connection-revoked.v1`, `ai.blockbrain.external-connections.connection-needs-reauth.v1`, `ai.blockbrain.external-connections.consenter-removed.v1`, `ai.blockbrain.external-connections.registration-client-repointed.v1`.',
    'Đăng ký nghe: `ai.blockbrain.events.published-digest.v1`.',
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
