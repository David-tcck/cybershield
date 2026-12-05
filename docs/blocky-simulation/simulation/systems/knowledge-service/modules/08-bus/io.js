INFO.bus.io = {
  in: [
    ['Sự kiện từ bối cảnh khác', 'ai.blockbrain.knowledge.file-uploaded.v1'],
  ],
  out: [
    ['Sự kiện công bố', 'ai.blockbrain.knowledge.knowledge-base-created.v1, ai.blockbrain.knowledge.file-uploaded.v1, ai.blockbrain.knowledge.kb-description-updated.v1, ai.blockbrain.knowledge.folder-description-updated.v1'],
  ],
  examples: [
    { title: 'Một sự kiện service này công bố', in: 'SUBJECT ai.blockbrain.knowledge.knowledge-base-created.v1\n{ "tenantId": "tnt_7a3c", "actor": "usr_19b4" }', out: 'Người tiêu thụ nhận, xử lý, báo đã nhận. Hỏng thì vào hàng đợi thư chết.' },
  ],
};
