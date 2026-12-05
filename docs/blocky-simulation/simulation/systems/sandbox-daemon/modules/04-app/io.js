INFO.app.io = {
  in: [
    ['Lời gọi API của daemon', 'Từ sandboxes, có bearer'],
    ['Lệnh và nội dung tệp', 'Từ người dùng hoặc agent'],
  ],
  out: [
    ['Nội dung tệp, đầu ra lệnh', 'Trong giới hạn'],
    ['Ảnh màn hình', 'Khi bật DESKTOP'],
  ],
  examples: [
    { title: 'Kiểm tra sức khỏe không có token', in: 'GET /healthz', out: '{ "ok": true }' },
  ],
};
