INFO.edge.io = {
  in: [
    ['Request HTTPS từ Internet', 'Mọi lời gọi từ mặt tiền và từ hệ thống của khách hàng'],
    ['OpenAPI của từng service', 'tyk-reconciler đọc để dựng định nghĩa API'],
  ],
  out: [
    ['Request đã định tuyến', 'Chuyển tới đúng service trong cụm'],
    ['429 hoặc 413', 'Khi vượt giới hạn tốc độ hoặc vượt kích thước cho phép'],
  ],
  examples: [
    { title: 'Vượt quota của tenant', in: 'POST /v2/api/chat/stream\nHost: khach-hang.example\nX-Forwarded-For: 203.0.113.44', out: 'HTTP/1.1 429 Too Many Requests\nretry-after: 30\n{ "error": "quota_exceeded", "scope": "tenant" }' },
  ],
};
