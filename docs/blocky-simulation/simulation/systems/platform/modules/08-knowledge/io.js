INFO.knowledge.io = {
  in: [
    ['Tệp tải lên', 'Tài liệu, bảng tính, bản trình bày, âm thanh, video'],
    ['Câu truy vấn', 'Từ agent, kèm phạm vi knowledge base'],
  ],
  out: [
    ['Đoạn chữ kèm vector', 'Lưu trong Postgres với pgvector'],
    ['Kết quả tìm', 'Các đoạn hợp nhất kèm nguồn'],
  ],
  examples: [
    { title: 'Tìm theo ngữ nghĩa trong một knowledge base', in: 'POST /api/v1/knowledge-bases/kb_55a1/chunks/search\n{ "query": "nghỉ phép năm", "topK": 4 }', out: '{ "hits": [ { "docId": "doc_77e2", "page": 12, "score": 0.83, "text": "Mỗi nhân viên có 12 ngày phép năm." } ] }' },
  ],
};
