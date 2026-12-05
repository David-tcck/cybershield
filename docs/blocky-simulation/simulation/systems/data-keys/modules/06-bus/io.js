INFO.bus.io = {
  in: [
    ['Kết quả của một quyết định', 'Từ lớp ứng dụng'],
  ],
  out: [
    ['Sự kiện công bố', 'ai.blockbrain.data-keys.data-key-minted.v1, ai.blockbrain.data-keys.data-key-destroyed.v1, ai.blockbrain.data-keys.data-key-destruction-scheduled.v1, ai.blockbrain.data-keys.data-key-destruction-cancelled.v1, ai.blockbrain.data-keys.data-key-restored.v1, ai.blockbrain.data-keys.partition-key-destroyed.v1'],
  ],
  examples: [
    { title: 'Một sự kiện service này công bố', in: 'SUBJECT ai.blockbrain.data-keys.data-key-minted.v1\n{ "tenantId": "tnt_7a3c", "actor": "usr_19b4" }', out: 'Người tiêu thụ nhận, xử lý, báo đã nhận. Hỏng thì vào hàng đợi thư chết.' },
  ],
};
