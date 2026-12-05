INFO.app.io = {
  in: [
    ['Sự kiện từ bối cảnh khác', 'Việc đã xảy ra ở nơi khác'],
    ['Khóa từ data-keys', 'Để mở trường niêm phong khi được phép'],
  ],
  out: [
    ['Mục trong sổ', 'Có số thứ tự và neo chuỗi'],
    ['Sự kiện phát hiện thủng', 'Khi dòng sự kiện không liền mạch'],
    ['Bản kê xuất', 'Khi có yêu cầu xuất sổ'],
  ],
  examples: [
    { title: 'Ghi một việc vào sổ', in: 'SUBJECT ai.blockbrain.external-connections.connection-authorized.v1\n{ "tenantId": "tnt_7a3c", "system": "sharepoint", "actor": "usr_19b4" }', out: '{ "entryId": "ent_4410", "seq": 90213, "chain": "ok", "anchoredAt": "2026-12-05T08:00:00Z" }' },
  ],
};
