INFO.app.io = {
  in: [
    ['Câu hỏi của người dùng', 'Kèm mã agent và mã luồng trò chuyện'],
    ['Định nghĩa agent', 'Từ workspace'],
    ['Guardrail và thiết lập mô hình', 'Từ tenants'],
  ],
  out: [
    ['Luồng sự kiện trả lời', 'Từng mẩu chữ kèm nguồn trích dẫn'],
    ['Sự kiện lượt hoàn tất', 'Cho analytics và reporting'],
    ['Hiện vật', 'Lưu lại ở workspace'],
  ],
  examples: [
    { title: 'Một lượt agent có tra tri thức', in: '{ "agentId": "agt_8f21", "message": "Chính sách nghỉ phép năm nay thế nào?", "threadId": "thr_2c90" }', out: '{ "steps": [ { "tool": "kb_search", "hits": 4 }, { "model": "gpt-4o-mini", "tokens": 1830 } ],\n  "answer": "Theo sổ tay nhân sự, mỗi nhân viên có 12 ngày phép năm.",\n  "sources": [ { "doc": "so-tay-nhan-su.pdf", "page": 12 } ] }' },
  ],
};
