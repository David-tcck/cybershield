INFO.bus.io = {
  in: [
    ['Kết quả của một quyết định', 'Từ lớp ứng dụng'],
  ],
  out: [
    ['Sự kiện công bố', 'ai.blockbrain.workspace.project-created.v1, ai.blockbrain.workspace-staff.preset-version-published.v1, ai.blockbrain.workspace-staff.preset-retired.v1, ai.blockbrain.workspace-staff.platform-publication-changed.v1'],
  ],
  examples: [
    { title: 'Một sự kiện service này công bố', in: 'SUBJECT ai.blockbrain.workspace.project-created.v1\n{ "tenantId": "tnt_7a3c", "actor": "usr_19b4" }', out: 'Người tiêu thụ nhận, xử lý, báo đã nhận. Hỏng thì vào hàng đợi thư chết.' },
  ],
};
