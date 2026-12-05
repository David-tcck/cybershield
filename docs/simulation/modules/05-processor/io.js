// Đầu vào, đầu ra và ví dụ của module "processor". Mọi dữ liệu ví dụ là dữ liệu giả lập.
// in / out: [[tên, mô tả]] (mô tả được phép dùng <code>…</code>). examples: [{ title, in, out }] — in/out là chữ thường, hiển thị nguyên văn.
INFO.processor.io = {
  in: [
    ['Message từ <code>blocky-logs-raw</code>', 'Log thô kèm nhãn nguồn do Alloy gắn; đọc theo lô.'],
    ['Bộ ánh xạ theo nguồn', 'Trường nào thành <code>event_type</code>, <code>occurred_at</code>, <code>src_ip</code>, <code>user_id</code>.'],
    ['Bảng tra tenant', 'domain_prefix ↔ org id của Zitadel ↔ tên tenant.'],
  ],
  out: [
    ['Dòng trong bảng <code>events</code> của PostgreSQL', 'Event theo schema chung; khóa <code>(event_id, occurred_at)</code>, ghi theo lô.'],
    ['Message vào <code>security-events-normalized</code>', 'Cùng event, khóa là tenant.'],
    ['Message vào <code>security-events-dlq</code>', 'Log không xử lý được, kèm lý do.'],
    ['Offset commit', 'Sau khi các lần ghi trên thành công.'],
  ],
  examples: [
    { title: 'Chuẩn hóa dòng log export bị từ chối của blocky (dữ liệu giả lập)',
      in: `{"time": "2026-12-05T08:15:02.114Z", "levelname": "WARNING", "name": "blocky.export",
 "message": "export denied: missing permission kb:export",
 "tenant": "acme", "user_id": "u-4821", "user_email": "anna.schmidt@acme.example",
 "request_id": "b7f3c0de", "path": "/api/v1/kb/kb-77/export", "status": 403}
nhãn: { deploy: "blocky", env: "prod" }`,
      out: `{ "schema_version": 1,
  "event_id": "blocky-b7f3c0de",
  "tenant": "acme",
  "env": "prod",
  "source": "blocky",
  "event_type": "authorization_failure",
  "occurred_at": "2026-12-05T08:15:02.114Z",
  "user_id": "u-4821",
  "action": "kb.export",
  "status": 403,
  "message": "export denied: missing permission kb:export" }

(user_email đã bị bỏ)` },
  ],
};
