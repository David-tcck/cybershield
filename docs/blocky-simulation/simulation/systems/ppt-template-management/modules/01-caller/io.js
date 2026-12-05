INFO.caller.io = {
  in: [
    ['Thao tác của người dùng hoặc tác vụ nền', 'Nguồn thật sự sinh ra lời gọi'],
    ['Token', 'JWT của Zitadel hoặc phantom token'],
  ],
  out: [
    ['Request HTTP', 'Tới ppt-template-management ở cổng 4062'],
    ['Bối cảnh tenant', 'Đi kèm mọi lời gọi'],
  ],
  examples: [
    { title: 'Một lời gọi điển hình vào service', in: 'GET /api/v1/internal/presentation/templates\nAuthorization: Bearer <phantom token>\nX-Tenant: tnt_7a3c', out: 'HTTP/1.1 200 OK\ncontent-type: application/json' },
  ],
};
