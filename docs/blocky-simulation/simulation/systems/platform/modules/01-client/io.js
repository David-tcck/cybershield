INFO.client.io = {
  in: [
    ['Thao tác của người dùng', 'Gõ câu hỏi, tải tệp, bấm nút trong giao diện'],
    ['Token đăng nhập', 'JWT của Zitadel, hoặc phiên đăng nhập của back-office'],
  ],
  out: [
    ['Lời gọi HTTPS', 'Đi tới gateway, luôn kèm token và bối cảnh tenant'],
    ['Luồng SSE', 'Nhận câu trả lời của agent theo từng mẩu chữ'],
  ],
  examples: [
    { title: 'Người dùng hỏi một câu trong giao diện web', in: 'POST /v2/api/chat/stream\nAuthorization: Bearer <JWT của Zitadel>\n{ "agentId": "agt_8f21", "message": "Chính sách nghỉ phép năm nay thế nào?" }', out: 'HTTP/1.1 200 OK\ncontent-type: text/event-stream\n\ndata: {"type":"text","value":"Theo tài liệu nhân sự"}\ndata: {"type":"source","doc":"so-tay-nhan-su.pdf","page":12}' },
  ],
};
