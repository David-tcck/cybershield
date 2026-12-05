// Đầu vào, đầu ra và ví dụ của module "ingress". Mọi dữ liệu ví dụ là dữ liệu giả lập.
INFO.ingress.io = {
  in: [
    ['Request HTTPS từ Internet', 'Kèm tên miền của tenant trong header <code>Host</code>.'],
    ['Bảng định tuyến theo tên miền', 'Tên miền nào về service nào.'],
    ['Ngưỡng giới hạn tốc độ', 'Đặt bằng annotation trên ingress.'],
  ],
  out: [
    ['Request đi tiếp vào Tyk', 'Phần nằm trong giới hạn.'],
    ['Phản hồi 429', 'Phần vượt trần, bị chặn trước khi chạm vào blocky.'],
  ],
  examples: [
    { title: 'Một đợt quét tự động bị chặn ở cửa',
      in: `420 request/giây từ 203.0.113.17 tới https://acme.example/cortex/message
Ngưỡng cấu hình: 200 request/giây cho mỗi địa chỉ nguồn`,
      out: `200 request/giây đi tiếp vào Tyk
220 request/giây nhận 429 Too Many Requests
Không pod blocky nào được đánh thức cho 220 request đó` },
  ],
};
