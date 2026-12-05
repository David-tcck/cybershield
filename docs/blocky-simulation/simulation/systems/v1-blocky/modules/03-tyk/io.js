// Đầu vào, đầu ra và ví dụ của module "tyk". Mọi dữ liệu ví dụ là dữ liệu giả lập.
INFO.tyk.io = {
  in: [
    ['Request đã qua ingress', 'Kèm bearer token xác định tenant.'],
    ['Kho định nghĩa API', 'Đường dẫn nào thuộc service nào.'],
    ['Chính sách quota theo tenant', 'Trần request mỗi giây cho từng khóa.'],
  ],
  out: [
    ['Request chuyển tiếp tới service đích', 'Phần nằm trong quota.'],
    ['Phản hồi 429 kèm tên tenant', 'Phần vượt quota của chính tenant đó, tenant khác không bị ảnh hưởng.'],
  ],
  examples: [
    { title: 'Quota chỉ siết đúng tenant đang gây tải',
      in: `Tenant acme.example:  780 request/giây
Tenant beta.example:   40 request/giây
Quota cấu hình: 300 request/giây cho mỗi tenant`,
      out: `acme.example: 300 đi tiếp, 480 nhận 429
beta.example:  40 đi tiếp, không ảnh hưởng gì
Pod blocky chỉ phải xử lý 340 thay vì 820` },
  ],
};
