INFO.app.io = {
  in: [
    ['Tệp mẫu', 'Từ quản trị'],
    ['Yêu cầu quy tắc', 'Từ mastra-operators'],
  ],
  out: [
    ['Quy tắc thiết kế', 'Màu, phông, bố cục'],
    ['Tham chiếu mẫu', 'Địa chỉ ở media-server'],
  ],
  examples: [
    { title: 'Lấy quy tắc thiết kế của một tổ chức', in: 'GET /api/v1/internal/presentation/templates?orgId=org_4f1', out: '{ "rules": { "primary": "#1f3b73", "font": "Inter", "slideRatio": "16:9" }, "etag": "W/\\"9c1\\"" }' },
  ],
};
