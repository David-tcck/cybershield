INFO.bus.io = {
  in: [
    ['Sự kiện từ bối cảnh khác', 'ai.blockbrain.disclosure.platform-consent-set.v1, ai.blockbrain.dead-letter.v1'],
  ],
  out: [
    ['Sự kiện công bố', 'ai.blockbrain.agent-runtime.run-completed.v1, ai.blockbrain.agent-runtime.provider-disclosed.v1, ai.blockbrain.presentation.template-requested.v1, ai.blockbrain.presentation.template-completed.v1, ai.blockbrain.presentation.template-failed.v1'],
  ],
  examples: [
    { title: 'Một sự kiện service này công bố', in: 'SUBJECT ai.blockbrain.agent-runtime.run-completed.v1\n{ "tenantId": "tnt_7a3c", "actor": "usr_19b4" }', out: 'Người tiêu thụ nhận, xử lý, báo đã nhận. Hỏng thì vào hàng đợi thư chết.' },
  ],
};
