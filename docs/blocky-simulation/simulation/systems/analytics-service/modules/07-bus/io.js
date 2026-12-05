INFO.bus.io = {
  in: [
    ['Sự kiện từ bối cảnh khác', 'ai.blockbrain.analytics.token-usage.v1, ai.blockbrain.analytics.invocation.v1, ai.blockbrain.analytics.reporting-rollup-completed.v1'],
  ],
  out: [
    ['Sự kiện công bố', 'Cho bối cảnh khác nghe'],
  ],
  examples: [
    { title: 'Một sự kiện service này công bố', in: 'SUBJECT ai.blockbrain.analytics-service.changed.v1\n{ "tenantId": "tnt_7a3c", "actor": "usr_19b4" }', out: 'Người tiêu thụ nhận, xử lý, báo đã nhận. Hỏng thì vào hàng đợi thư chết.' },
  ],
};
