INFO.bus.io = {
  in: [
    ['Sự kiện từ bối cảnh khác', 'ai.blockbrain.knowledge.file-uploaded.v1, ai.blockbrain.workspace.project-created.v1, ai.blockbrain.workflows.workflow-deleted.v1'],
  ],
  out: [
    ['Sự kiện công bố', 'ai.blockbrain.dlq.product-insights.*'],
  ],
  examples: [
    { title: 'Một sự kiện service này công bố', in: 'SUBJECT ai.blockbrain.dlq.product-insights.*\n{ "tenantId": "tnt_7a3c", "actor": "usr_19b4" }', out: 'Người tiêu thụ nhận, xử lý, báo đã nhận. Hỏng thì vào hàng đợi thư chết.' },
  ],
};
