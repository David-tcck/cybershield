INFO.governance.io = {
  in: [
    ['Sự kiện từ các bối cảnh', 'Việc đã xảy ra ở nơi khác'],
    ['Yêu cầu xuất dữ liệu', 'Kèm sink và dạng dữ liệu'],
  ],
  out: [
    ['Mục trong sổ kiểm toán', 'Có neo để phát hiện sửa đổi'],
    ['Cho phép hoặc từ chối xuất', 'Kèm lý do'],
  ],
  examples: [
    { title: 'Ghi một việc vào sổ kiểm toán', in: 'SUBJECT ai.blockbrain.external-connections.connection-authorized.v1\n{ "tenantId": "tnt_7a3c", "system": "sharepoint", "actor": "usr_19b4" }', out: '{ "entryId": "ent_4410", "seq": 90213, "chain": "ok", "anchoredAt": "2026-12-05T08:00:00Z" }' },
  ],
};
