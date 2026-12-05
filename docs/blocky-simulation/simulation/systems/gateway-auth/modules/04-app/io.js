INFO.app.io = {
  in: [
    ['Khóa API sk-…', 'Khóa mờ do khách hàng giữ'],
    ['Yêu cầu lấy khóa công khai', 'Từ các service khác'],
  ],
  out: [
    ['Phantom token', 'JWT RS256 ngắn hạn, kèm tổ chức'],
    ['Tài liệu JWKS', 'Khóa công khai để kiểm chữ ký'],
    ['401 Unauthorized', 'Khi khóa sai hoặc đã thu hồi'],
  ],
  examples: [
    { title: 'Đổi khóa lấy token', in: 'POST /api/v1/internal/token\n{ "apiKey": "sk-giả-lập-không-dùng-thật" }', out: '{ "access_token": "<JWT RS256>", "token_type": "Bearer", "expires_in": 300, "org_id": "org_41d2" }' },
    { title: 'Lấy khóa công khai', in: 'GET /.well-known/jwks.json', out: '{ "keys": [ { "kty": "RSA", "alg": "RS256", "kid": "k1", "use": "sig" } ] }' },
  ],
};
