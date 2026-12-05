INFO.bus.io = {
  in: [
    ['Kết quả của một quyết định', 'Từ lớp ứng dụng'],
  ],
  out: [
    ['Sự kiện công bố', 'sự kiện mức dùng gửi lên NATS qua callback nats_usage'],
  ],
  examples: [
    { title: 'Một sự kiện service này công bố', in: 'SUBJECT sự kiện mức dùng gửi lên NATS qua callback nats_usage\n{ "tenantId": "tnt_7a3c", "actor": "usr_19b4" }', out: 'Người tiêu thụ nhận, xử lý, báo đã nhận. Hỏng thì vào hàng đợi thư chết.' },
  ],
};
