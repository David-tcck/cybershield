INFO.identity.io = {
  in: [
    ['JWT của Zitadel', 'Token của một con người đã đăng nhập'],
    ['Khóa API sk-…', 'Khóa mờ của một hệ thống gọi máy sang máy'],
  ],
  out: [
    ['Phantom token', 'JWT RS256 ngắn hạn, ký bởi gateway-auth'],
    ['Bối cảnh người dùng', 'userId, orgId và vai trò, đọc từ claim'],
  ],
  examples: [
    { title: 'Đổi khóa API lấy phantom token', in: 'POST /api/v1/internal/token\n{ "apiKey": "sk-giả-lập-không-dùng-thật" }', out: '{ "access_token": "<JWT RS256>", "expires_in": 300, "org_id": "org_41d2" }' },
  ],
};
