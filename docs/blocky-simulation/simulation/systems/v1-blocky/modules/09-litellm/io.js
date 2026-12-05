// Đầu vào, đầu ra và ví dụ của module "litellm". Mọi dữ liệu ví dụ là dữ liệu giả lập.
INFO.litellm.io = {
  in: [
    ['Yêu cầu sinh văn bản hoặc vector', 'Kèm bí danh mô hình, không phải tên nhà cung cấp.'],
    ['Thông tin quy trách nhiệm', 'Tenant, người dùng, hội thoại, loại hành động.'],
    ['Khóa ảo của tenant', 'Mỗi tenant một khóa riêng.'],
  ],
  out: [
    ['Câu trả lời của mô hình', 'Trả về dạng dòng chảy để hiện dần trên màn hình.'],
    ['Sự kiện sử dụng', 'Số token và chi phí, quy được về từng tenant.'],
    ['Lỗi khi quá hạn mức', 'Khi tenant chạm trần chi tiêu.'],
  ],
  examples: [
    { title: 'Một lệnh gọi có đủ thông tin quy trách nhiệm',
      in: `POST {LITELLM}/chat/completions
{ "model": "chat-default",
  "messages": [...],
  "metadata": {
    "actionType": "chat",
    "orgId":   "org_acme_204",
    "userId":  "u_7731",
    "threadId":"c_8f21" } }`,
      out: `Câu trả lời của mô hình, trả dần theo dòng

Sự kiện sử dụng gửi đi:
  { "orgId": "org_acme_204", "tokens": 820, "actionType": "chat" }

Thiếu orgId thì sự kiện vẫn gửi, nhưng rơi vào nhóm
"unknown" và báo cáo chi phí của tenant này bị hụt.` },
  ],
};
