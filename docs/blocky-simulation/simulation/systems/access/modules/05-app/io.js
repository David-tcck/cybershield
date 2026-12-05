INFO.app.io = {
  in: [
    ['Lời gọi đã xác thực', 'Kèm bối cảnh người dùng và tổ chức'],
    ['Dữ liệu đồng bộ thư mục', 'Người dùng và nhóm từ hệ thống của khách hàng'],
  ],
  out: [
    ['Quyết định cho phép', 'Người này có dùng được tính năng kia không'],
    ['Bản ghi khóa API, vai trò, nhóm', 'Dữ liệu quản trị'],
    ['Sự kiện thay đổi người dùng', 'Cho bối cảnh khác dọn theo'],
  ],
  examples: [
    { title: 'Hỏi quyền truy cập một tính năng', in: 'GET /api/v1/permissions?feature=workflows\nAuthorization: Bearer <phantom token>', out: '{ "feature": "workflows", "allowed": true, "reason": "role:admin" }' },
    { title: 'Thu hồi một khóa API', in: 'DELETE /api/v1/admin/api-keys/key_3f81', out: '{ "id": "key_3f81", "state": "revoked", "revokedAt": "2026-12-05T08:00:00Z" }' },
  ],
};
