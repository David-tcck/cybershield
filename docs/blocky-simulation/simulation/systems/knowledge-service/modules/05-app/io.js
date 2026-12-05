INFO.app.io = {
  in: [
    ['Câu truy vấn', 'Kèm phạm vi knowledge base và bối cảnh người dùng'],
    ['Thao tác quản lý', 'Tạo knowledge base, thư mục, tài liệu'],
  ],
  out: [
    ['Kết quả tìm', 'Các đoạn hợp nhất kèm điểm và nguồn'],
    ['Trạng thái nạp', 'Tài liệu đang ở chặng nào'],
  ],
  examples: [
    { title: 'Tìm theo ngữ nghĩa', in: 'POST /api/v1/knowledge-bases/kb_55a1/chunks/search\n{ "query": "nghỉ phép năm", "topK": 4 }', out: '{ "hits": [ { "docId": "doc_77e2", "page": 12, "score": 0.83, "text": "Mỗi nhân viên có 12 ngày phép năm." } ] }' },
  ],
};
