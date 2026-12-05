INFO.workspace.io = {
  in: [
    ['Yêu cầu mở hoặc sửa agent', 'Kèm bối cảnh người dùng và tenant'],
    ['Tệp đính kèm', 'Người dùng gửi lên trong lúc trò chuyện'],
  ],
  out: [
    ['Định nghĩa agent', 'Tên, hướng dẫn, công cụ, knowledge base gắn kèm'],
    ['Hiện vật', 'Kết quả agent tạo ra, lưu lại để mở sau'],
  ],
  examples: [
    { title: 'Đọc định nghĩa một agent', in: 'GET /api/v1/agents/agt_8f21\nAuthorization: Bearer <phantom token>', out: '{ "id": "agt_8f21", "name": "Trợ lý nhân sự", "tools": ["kb_search", "web_fetch"], "knowledgeBases": ["kb_55a1"] }' },
  ],
};
