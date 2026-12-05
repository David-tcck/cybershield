INFO.agent.io = {
  in: [
    ['Câu hỏi của người dùng', 'Kèm id agent và lịch sử trò chuyện'],
    ['Định nghĩa agent', 'Từ workspace'],
    ['Đoạn tri thức', 'Từ knowledge-service'],
  ],
  out: [
    ['Dòng sự kiện trả lời', 'Từng mẩu chữ cùng nguồn trích dẫn'],
    ['Sự kiện dùng tài nguyên', 'Đẩy lên NATS cho analytics và reporting'],
  ],
  examples: [
    { title: 'Một lượt agent có dùng tri thức', in: '{ "agentId": "agt_8f21", "message": "Chính sách nghỉ phép năm nay thế nào?", "threadId": "thr_2c90" }', out: '{ "steps": [ { "tool": "kb_search", "hits": 4 }, { "model": "gpt-4o-mini", "tokens": 1830 } ],\n  "answer": "Theo sổ tay nhân sự, mỗi nhân viên có 12 ngày phép năm.",\n  "sources": [ { "doc": "so-tay-nhan-su.pdf", "page": 12 } ] }' },
  ],
};
