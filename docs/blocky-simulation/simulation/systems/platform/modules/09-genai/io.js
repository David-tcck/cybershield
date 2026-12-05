INFO.genai.io = {
  in: [
    ['Yêu cầu sinh chữ', 'Từ agent, knowledge-service hoặc memory'],
    ['Danh mục và ánh xạ tenant', 'Ai được dùng mô hình nào'],
  ],
  out: [
    ['Câu trả lời của mô hình', 'Chữ hoặc dòng chữ'],
    ['Số token đã dùng', 'Đẩy lên NATS để tính chi phí'],
  ],
  examples: [
    { title: 'Gọi mô hình qua LiteLLM', in: 'POST /v1/chat/completions\n{ "model": "gpt-4o-mini", "messages": [ { "role": "user", "content": "Tóm tắt đoạn này" } ] }', out: '{ "choices": [ { "message": { "content": "Đoạn này nói về chính sách nghỉ phép." } } ],\n  "usage": { "prompt_tokens": 1420, "completion_tokens": 410 } }' },
  ],
};
