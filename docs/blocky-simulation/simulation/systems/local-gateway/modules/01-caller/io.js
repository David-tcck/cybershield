INFO.caller.io = {
  in: [
    ['Thao tác của người dùng hoặc tác vụ nền', 'Nguồn thật sự sinh ra lời gọi'],
    ['Token', 'JWT của Zitadel hoặc phantom token'],
  ],
  out: [
    ['Request HTTP', 'Tới local-gateway ở cổng 9080'],
    ['Bối cảnh tenant', 'Đi kèm mọi lời gọi'],
  ],
  examples: [
    { title: 'Một lời gọi điển hình vào service', in: 'GET http://localhost:9080/<tiền tố> cho mỗi service đã đăng ký\nAuthorization: Bearer <phantom token>\nX-Tenant: tnt_7a3c', out: 'HTTP/1.1 200 OK\ncontent-type: application/json' },
  ],
};
