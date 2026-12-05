INFO.auth.io = {
  in: [
    ['Tiêu đề Authorization', 'JWT, phantom token, hoặc khóa sk-…'],
  ],
  out: [
    ['Bối cảnh người dùng', 'userId, orgId, vai trò'],
    ['401 Unauthorized', 'Khi token hỏng hoặc hết hạn'],
  ],
  examples: [
    { title: 'Dựng bối cảnh người dùng từ token', in: 'Authorization: Bearer <JWT RS256>', out: '{ "userId": "usr_19b4", "orgId": "org_41d2", "roles": ["admin"] }' },
  ],
};
