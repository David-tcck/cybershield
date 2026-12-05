// Đầu vào, đầu ra và ví dụ của module "console". Mọi dữ liệu ví dụ là dữ liệu giả lập.
// in / out: [[tên, mô tả]] (mô tả được phép dùng <code>…</code>). examples: [{ title, in, out }] — in/out là chữ thường, hiển thị nguyên văn.
INFO.console.io = {
  in: [
    ['Yêu cầu của người vận hành', 'Qua API (đã đăng nhập bằng Zitadel) hoặc qua Grafana.'],
    ['Dữ liệu', 'Alert và rule từ PostgreSQL; event từ Elasticsearch; metric từ Prometheus.'],
    ['Alert mới', 'Từ detection-worker, để gửi thông báo.'],
  ],
  out: [
    ['Phản hồi JSON của API', 'Dưới <code>/api/v1/…</code>; lỗi theo một định dạng chung.'],
    ['Dashboard trên Grafana', 'Alert, điều tra, sức khỏe pipeline.'],
    ['Thông báo qua webhook', 'Tóm tắt alert kèm đường dẫn điều tra.'],
  ],
  examples: [
    { title: 'Xem một alert qua API (phản hồi rút gọn)',
      in: `GET /api/v1/alerts/alr-0192
Authorization: Bearer <token OIDC của người vận hành>`,
      out: `HTTP/1.1 200 OK
{ "id": "alr-0192",
  "title": "Brute-force đăng nhập từ 203.0.113.45",
  "tenant": "acme", "severity": "high", "status": "new",
  "explanation": "Từ 10 lần đăng nhập sai của cùng một IP trên một tenant trong 5 phút",
  "matched_values": { "count": 10, "threshold": 10, "window_seconds": 300 },
  "evidence_event_ids": ["zitadel-1f0a9c", "…"] }` },
    { title: 'Thông báo gửi tới kênh của đội vận hành',
      in: `Alert mới mức cao: alr-0192`,
      out: `[CAO] Brute-force đăng nhập · tenant acme · IP 203.0.113.45
10 lần sai trong 5 phút · phát hiện 08:15:03 UTC (trễ 1 giây)
Điều tra: <đường dẫn dashboard đã lọc tenant=acme, 08:00–08:20>` },
  ],
};
