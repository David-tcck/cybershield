INFO.bus.io = {
  in: [
    ['Sự kiện từ bối cảnh khác', 'ai.blockbrain.events.published-digest.v1'],
  ],
  out: [
    ['Sự kiện công bố', 'ai.blockbrain.external-connections.connection-authorized.v1, ai.blockbrain.external-connections.connection-enabled.v1, ai.blockbrain.external-connections.connection-disabled.v1, ai.blockbrain.external-connections.connection-revoked.v1, ai.blockbrain.external-connections.connection-needs-reauth.v1, ai.blockbrain.external-connections.consenter-removed.v1, ai.blockbrain.external-connections.registration-client-repointed.v1'],
  ],
  examples: [
    { title: 'Một sự kiện service này công bố', in: 'SUBJECT ai.blockbrain.external-connections.connection-authorized.v1\n{ "tenantId": "tnt_7a3c", "actor": "usr_19b4" }', out: 'Người tiêu thụ nhận, xử lý, báo đã nhận. Hỏng thì vào hàng đợi thư chết.' },
  ],
};
