INFO.tenancy.io = {
  in: [
    ['orgId từ iam', 'Tên bất biến của một tổ chức'],
    ['Bối cảnh request', 'Tên miền hoặc claim trong token'],
  ],
  out: [
    ['TenantId', 'Khóa mà mọi bối cảnh khác dùng'],
    ['Chính sách của tenant', 'Trạng thái, nơi đặt, guardrail, thiết lập embedding'],
  ],
  examples: [
    { title: 'Phân giải tenant từ tên miền', in: 'GET /api/v1/internal/tenants/resolve?host=khach-hang.example', out: '{ "tenantId": "tnt_7a3c", "orgId": "org_41d2", "state": "active", "placement": "htz-dev" }' },
  ],
};
