INFO.bus.io = {
  in: [
    ['Kết quả của một quyết định', 'Từ lớp ứng dụng'],
  ],
  out: [
    ['Sự kiện công bố', 'ai.blockbrain.disclosure.platform-consent-set.v1, ai.blockbrain.disclosure.consent-proposed.v1, ai.blockbrain.disclosure.consent-approved.v1, ai.blockbrain.disclosure.consent-rejected.v1, ai.blockbrain.disclosure.consent-revoked.v1, ai.blockbrain.disclosure.discloser-granted.v1, ai.blockbrain.disclosure.discloser-revoked.v1, ai.blockbrain.disclosure.sink-registered.v1'],
  ],
  examples: [
    { title: 'Một sự kiện service này công bố', in: 'SUBJECT ai.blockbrain.disclosure.platform-consent-set.v1\n{ "tenantId": "tnt_7a3c", "actor": "usr_19b4" }', out: 'Người tiêu thụ nhận, xử lý, báo đã nhận. Hỏng thì vào hàng đợi thư chết.' },
  ],
};
