INFO.http.io = {
  in: [
    ['Request HTTP', 'Đường dẫn, tiêu đề, thân request'],
    ['Schema', 'Định nghĩa dữ liệu hợp lệ'],
  ],
  out: [
    ['Lời gọi tới lớp ứng dụng', 'Dữ liệu đã kiểm, đã có kiểu'],
    ['400 Bad Request', 'Khi dữ liệu không hợp lệ'],
    ['Đặc tả OpenAPI', 'Cho Scalar và tyk-reconciler'],
  ],
  examples: [
    { title: 'Dữ liệu gửi lên không hợp lệ', in: 'POST không phơi đường gọi, vào bằng Kubernetes exec\n{ "name": "" }', out: 'HTTP/1.1 400 Bad Request\n{ "error": "validation_failed", "issues": [ { "path": ["name"], "message": "không được rỗng" } ] }' },
  ],
};
