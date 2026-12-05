INFO.authz.io = {
  in: [
    ['Bối cảnh người dùng', 'userId và orgId'],
    ['Đối tượng và hành động', 'Thứ cần kiểm'],
  ],
  out: [
    ['Cho phép hoặc từ chối', 'Trả lời nhị phân'],
    ['403 Forbidden', 'Khi không được phép'],
  ],
  examples: [
    { title: 'Kiểm một quan hệ', in: 'POST /stores/<store>/check\n{ "tuple_key": { "user": "user:usr_19b4", "relation": "viewer", "object": "knowledge_base:obj_55a1" } }', out: '{ "allowed": true }' },
  ],
};
