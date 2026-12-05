INFO.app.io = {
  in: [
    ['Yêu cầu gọi mô hình', 'Định dạng kiểu OpenAI'],
    ['Tên mô hình', 'Theo tên khai trong config'],
  ],
  out: [
    ['Kết quả từ mô hình', 'Dạng luồng hoặc trọn gói'],
    ['Sự kiện mức dùng', 'Lên NATS'],
  ],
  examples: [
    { title: 'Một lượt gọi mô hình', in: 'POST /chat/completions\n{ "model": "azure-gpt-51", "messages": [ … ] }', out: '{ "choices": [ … ], "usage": { "prompt_tokens": 1420, "completion_tokens": 410 } }' },
  ],
};
