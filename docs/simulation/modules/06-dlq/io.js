// Đầu vào, đầu ra và ví dụ của module "dlq". Mọi dữ liệu ví dụ là dữ liệu giả lập.
// in / out: [[tên, mô tả]] (mô tả được phép dùng <code>…</code>). examples: [{ title, in, out }] — in/out là chữ thường, hiển thị nguyên văn.
INFO.dlq.io = {
  in: [
    ['Message hỏng từ normalizer hoặc detection-worker', 'Không giải mã được, thiếu trường, không có tenant, hoặc hết lượt thử.'],
    ['Header kèm theo', 'Lý do lỗi, số lần đã thử, vị trí gốc, thời điểm lỗi.'],
  ],
  out: [
    ['Message nằm chờ trên <code>security-events-dlq</code>', 'Giữ nguyên payload gốc để điều tra.'],
    ['Metric', 'Số message mới theo lý do lỗi; cảnh báo khi khác 0.'],
    ['Phát lại (thủ công)', 'Sau khi sửa lỗi, công cụ đưa message về topic gốc.'],
  ],
  examples: [
    { title: 'Log của Tyk không tra được tenant',
      in: `topic gốc: blocky-logs-raw, partition 4, offset 91390
value: {"time": "2026-12-05T08:15:07Z", "host": "newco.blocky.example", "path": "/api/v1/login", "status": 401, "client_ip": "203.0.113.45"}
(tenant "newco" vừa được tạo, bảng tra chưa có)`,
      out: `topic = security-events-dlq
headers:
  x-error-reason    = "tenant lookup: unknown host newco.blocky.example"
  x-attempts        = 3
  x-original-topic  = blocky-logs-raw
  x-original-offset = 4/91390
value = nguyên văn payload gốc

→ sau khi bảng tra được làm mới, phát lại message này` },
  ],
};
