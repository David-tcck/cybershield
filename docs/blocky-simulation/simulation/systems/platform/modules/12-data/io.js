INFO.data.io = {
  in: [
    ['Truy vấn từ các service', 'Đọc và ghi dữ liệu nghiệp vụ'],
    ['Sự kiện được công bố', 'Việc đã xảy ra ở một bối cảnh'],
  ],
  out: [
    ['Kết quả truy vấn', 'Hàng dữ liệu hoặc kết quả tìm theo vector'],
    ['Sự kiện giao cho người tiêu thụ', 'Theo chủ đề mà mỗi service đăng ký'],
  ],
  examples: [
    { title: 'Một sự kiện dùng token đi qua NATS', in: 'SUBJECT ai.blockbrain.analytics.token-usage.v1\n{ "tenantId": "tnt_7a3c", "userId": "usr_19b4", "model": "gpt-4o-mini", "promptTokens": 1420, "completionTokens": 410 }', out: 'analytics-service nhận, ghi vào Postgres, cập nhật mức dùng Compute Block của người dùng' },
  ],
};
