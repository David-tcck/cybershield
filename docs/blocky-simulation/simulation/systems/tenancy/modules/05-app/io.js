INFO.app.io = {
  in: [
    ['Yêu cầu phân giải tenant', 'Tên miền, hoặc claim trong token'],
    ['Sự kiện vòng đời tổ chức', 'Từ iam'],
  ],
  out: [
    ['TenantId và chính sách', 'Khóa mà mọi bối cảnh khác dùng'],
    ['Sự kiện của tenancy', 'Sửa việc nhận nuôi, ghi nhận chuyển tenant cũ'],
  ],
  examples: [
    { title: 'Phân giải tenant từ tên miền', in: 'GET /tenants/resolve?host=khach-hang.example', out: '{ "tenantId": "tnt_7a3c", "orgId": "org_41d2", "state": "active", "placement": "htz-dev" }' },
  ],
};
