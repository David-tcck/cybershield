INFO.bus.io = {
  in: [
    ['Sự kiện từ bối cảnh khác', 'ai.blockbrain.iam.organisation-registered.v1, ai.blockbrain.iam.organisation-adopted.v1, ai.blockbrain.iam.organisation-suspended.v1, ai.blockbrain.iam.organisation-reinstated.v1, ai.blockbrain.iam.identity-provider-linked.v1'],
  ],
  out: [
    ['Sự kiện công bố', 'ai.blockbrain.tenancy.legacy-adoption-corrected.v1, ai.blockbrain.tenancy-staff.tenant-directory-read.v1, ai.blockbrain.tenancy-staff.legacy-tenant-move-recorded.v1'],
  ],
  examples: [
    { title: 'Một sự kiện service này công bố', in: 'SUBJECT ai.blockbrain.tenancy.legacy-adoption-corrected.v1\n{ "tenantId": "tnt_7a3c", "actor": "usr_19b4" }', out: 'Người tiêu thụ nhận, xử lý, báo đã nhận. Hỏng thì vào hàng đợi thư chết.' },
  ],
};
