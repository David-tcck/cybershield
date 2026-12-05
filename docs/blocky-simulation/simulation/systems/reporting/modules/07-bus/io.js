INFO.bus.io = {
  in: [
    ['Kết quả của một quyết định', 'Từ lớp ứng dụng'],
  ],
  out: [
    ['Sự kiện công bố', 'ai.blockbrain.reporting-staff.product-written.v1, ai.blockbrain.reporting-staff.product-removed.v1, ai.blockbrain.reporting-staff.product-registry-viewed.v1, ai.blockbrain.reporting-staff.product-change-refused.v1'],
  ],
  examples: [
    { title: 'Một sự kiện service này công bố', in: 'SUBJECT ai.blockbrain.reporting-staff.product-written.v1\n{ "tenantId": "tnt_7a3c", "actor": "usr_19b4" }', out: 'Người tiêu thụ nhận, xử lý, báo đã nhận. Hỏng thì vào hàng đợi thư chết.' },
  ],
};
