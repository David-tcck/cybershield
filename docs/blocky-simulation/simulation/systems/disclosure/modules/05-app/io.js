INFO.app.io = {
  in: [
    ['Yêu cầu tiết lộ', 'Bản ghi, sink, dạng dữ liệu'],
    ['Thao tác đồng ý', 'Đề xuất, duyệt, từ chối, thu hồi'],
  ],
  out: [
    ['Cho phép hoặc từ chối', 'Kèm lý do cụ thể'],
    ['Sự kiện đồng ý và sink', 'Cho bối cảnh khác và cho sổ kiểm toán'],
  ],
  examples: [
    { title: 'Hỏi trước khi gửi một bản ghi ra ngoài', in: 'POST /disclosures/check\n{ "tenantId": "tnt_7a3c", "sink": "snk_model_eu", "recordType": "chat_transcript" }', out: '{ "allowed": false, "reason": "chưa có đồng ý ở mức nền tảng cho loại bản ghi này" }' },
  ],
};
