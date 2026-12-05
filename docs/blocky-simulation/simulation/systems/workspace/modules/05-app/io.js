INFO.app.io = {
  in: [
    ['Yêu cầu đọc hoặc sửa agent', 'Kèm bối cảnh người dùng và tenant'],
    ['Tệp đính kèm', 'Người dùng gửi lên trong lúc trò chuyện'],
  ],
  out: [
    ['Định nghĩa agent', 'Tên, hướng dẫn, công cụ, knowledge base'],
    ['Hiện vật', 'Kết quả agent tạo ra, lưu lại để mở sau'],
    ['Sự kiện thư viện', 'Khi một bản dựng sẵn được xuất bản hoặc thu hồi'],
  ],
  examples: [
    { title: 'Đọc định nghĩa một agent', in: 'GET /api/v1/agents/agt_8f21\nAuthorization: Bearer <phantom token>', out: '{ "id": "agt_8f21", "name": "Trợ lý nhân sự", "tools": ["kb_search"], "knowledgeBases": ["kb_55a1"] }' },
  ],
};
