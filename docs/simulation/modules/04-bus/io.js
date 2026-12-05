// Đầu vào, đầu ra và ví dụ của module "bus". Mọi dữ liệu ví dụ là dữ liệu giả lập.
// in / out: [[tên, mô tả]] (mô tả được phép dùng <code>…</code>). examples: [{ title, in, out }] — in/out là chữ thường, hiển thị nguyên văn.
INFO.bus.io = {
  in: [
    ['Message từ Alloy', 'Log đã lọc, ghi vào <code>blocky-logs-raw</code>.'],
    ['Message từ normalizer', 'Event đã chuẩn hóa vào <code>security-events-normalized</code>; message hỏng vào <code>security-events-dlq</code>.'],
    ['Offset commit', 'Mỗi consumer group tự ghi nhớ đã đọc tới đâu.'],
  ],
  out: [
    ['Message cho consumer group', 'Giao theo thứ tự trong từng partition, ít nhất một lần.'],
    ['Xác nhận ghi cho producer', 'Sau khi đủ số bản sao đồng bộ.'],
    ['Chỉ số lag', 'Theo từng nhóm và từng partition; Prometheus thu qua exporter.'],
  ],
  examples: [
    { title: 'Một event đã chuẩn hóa trên topic (số partition và offset là ví dụ)',
      in: `Producer: normalizer
topic = security-events-normalized
key   = "acme"
value = { "event_id": "blocky-b7f3c0de", "tenant": "acme", "event_type": "authorization_failure", ... }`,
      out: `partition = hash("acme") mod 12 = 4
offset    = 91277
→ nhóm "detection-worker" đọc message này ở partition 4
→ mọi event khác của tenant "acme" cũng nằm ở partition 4, đúng thứ tự` },
  ],
};
