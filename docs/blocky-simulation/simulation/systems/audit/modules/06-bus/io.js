INFO.bus.io = {
  in: [
    ['Sự kiện từ bối cảnh khác', 'ai.blockbrain.agent-runtime.run-completed.v1, ai.blockbrain.external-connections.connection-authorized.v1'],
  ],
  out: [
    ['Sự kiện công bố', 'ai.blockbrain.audit.chain-anchored.v1, ai.blockbrain.audit.anchor.v1, ai.blockbrain.audit.stream-gap-detected.v1, ai.blockbrain.audit.export-manifest.v1, ai.blockbrain.audit.digest-chain-forked.v1, ai.blockbrain.audit.subject-key-destroyed.v1'],
  ],
  examples: [
    { title: 'Một sự kiện service này công bố', in: 'SUBJECT ai.blockbrain.audit.chain-anchored.v1\n{ "tenantId": "tnt_7a3c", "actor": "usr_19b4" }', out: 'Người tiêu thụ nhận, xử lý, báo đã nhận. Hỏng thì vào hàng đợi thư chết.' },
  ],
};
