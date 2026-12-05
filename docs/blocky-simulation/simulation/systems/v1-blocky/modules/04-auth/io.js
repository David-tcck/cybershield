// Đầu vào, đầu ra và ví dụ của module "auth". Mọi dữ liệu ví dụ là dữ liệu giả lập.
INFO.auth.io = {
  in: [
    ['Bearer token', 'JWT của Zitadel, hoặc khóa API dạng <code>sk-</code>.'],
    ['Bộ khóa công khai JWKS', 'Dùng kiểm chữ ký mà không cần gọi mạng.'],
    ['Bộ nhớ tạm kết quả nội soi', 'Tránh gọi Zitadel ở mọi request.'],
  ],
  out: [
    ['Ngữ cảnh người dùng', 'Mã người dùng, mã tổ chức, danh sách vai trò.'],
    ['Phản hồi 401', 'Token hỏng, hết hạn hoặc đã bị thu hồi.'],
  ],
  examples: [
    { title: 'Một token hợp lệ trở thành ngữ cảnh người dùng',
      in: `Authorization: Bearer <JWT RS256, cắt ngắn>
Chữ ký khớp JWKS, còn hạn
Nội soi trả về hồ sơ đầy đủ (JWT không mang email)`,
      out: `{ "userId": "u_7731",
  "orgId":  "org_acme_204",
  "email":  "lan@acme.example",
  "roles":  ["kb:builder"] }

Ngữ cảnh này đi theo request suốt phần còn lại của đường đi` },
  ],
};
