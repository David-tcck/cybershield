INFO.authz.io = {
  in: [
    ['Bối cảnh người dùng', 'userId, orgId, vai trò'],
    ['Câu hỏi quan hệ', 'Đối tượng và hành động cần kiểm'],
  ],
  out: [
    ['Cho phép hoặc từ chối', 'Một câu trả lời nhị phân'],
    ['Danh sách đối tượng', 'Những thứ người này được xem'],
  ],
  examples: [
    { title: 'Kiểm quyền đọc một knowledge base', in: 'POST /stores/<store>/check\n{ "tuple_key": { "user": "user:usr_19b4", "relation": "viewer", "object": "knowledge_base:kb_55a1" } }', out: '{ "allowed": true }' },
  ],
};
