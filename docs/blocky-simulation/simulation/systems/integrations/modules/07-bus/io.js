INFO.bus.io = {
  in: [
    ['Sự kiện từ bối cảnh khác', 'ai.blockbrain.iam.tenant-provisioned.v1'],
  ],
  out: [
    ['Sự kiện công bố', 'ai.blockbrain.integrations-staff.connector-version-published.v1, ai.blockbrain.integrations-staff.connector-retired.v1, ai.blockbrain.integrations-staff.connector-distribution-changed.v1, ai.blockbrain.integrations-staff.connector-change-refused.v1'],
  ],
  examples: [
    { title: 'Một sự kiện service này công bố', in: 'SUBJECT ai.blockbrain.integrations-staff.connector-version-published.v1\n{ "tenantId": "tnt_7a3c", "actor": "usr_19b4" }', out: 'Người tiêu thụ nhận, xử lý, báo đã nhận. Hỏng thì vào hàng đợi thư chết.' },
  ],
};
