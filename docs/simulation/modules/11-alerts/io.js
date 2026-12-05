// Đầu vào, đầu ra và ví dụ của module "alerts". Mọi dữ liệu ví dụ là dữ liệu giả lập.
// in / out: [[tên, mô tả]] (mô tả được phép dùng <code>…</code>). examples: [{ title, in, out }] — in/out là chữ thường, hiển thị nguyên văn.
INFO.alerts.io = {
  in: [
    ['Upsert alert từ detection-worker', 'Tạo mới hoặc cập nhật lần cuối thấy, số lần xuất hiện, bằng chứng.'],
    ['Thao tác của đội vận hành qua API', 'Nhận xử lý, đóng, đánh dấu báo động giả, ghi chú; bật / tắt và sửa rule.'],
    ['Bảng tra tenant', 'Làm mới định kỳ từ sổ đăng ký tenant của Blocky.'],
    ['Vector mô tả alert', 'Từ job nền: embedding của tên rule, đối tượng và giá trị đã khớp.'],
  ],
  out: [
    ['Danh sách và chi tiết alert', 'Cho API và cho Grafana (nguồn dữ liệu PostgreSQL).'],
    ['Danh sách rule đang bật', 'Cho detection-worker.'],
    ['Alert cũ gần nghĩa', 'Vài alert gần nhất theo khoảng cách vector, kèm cách đã xử lý.'],
  ],
  examples: [
    { title: 'Upsert một alert brute-force (rút gọn)',
      in: `INSERT INTO alerts (fingerprint, rule_id, tenant, severity, status, first_seen, last_seen, occurrence_count, matched_values, evidence_event_ids)
VALUES ('brute-force|acme|203.0.113.45', 'r-01', 'acme', 'high', 'new', $1, $1, 1, $2, $3)
ON CONFLICT (fingerprint) WHERE status IN ('new', 'in_progress')
DO UPDATE SET last_seen = EXCLUDED.last_seen, occurrence_count = alerts.occurrence_count + 1;`,
      out: `Lần đầu:      thêm 1 dòng, status = "new", occurrence_count = 1
Các lần sau:  vẫn 1 dòng, occurrence_count = 2, 3, … và last_seen được cập nhật` },
    { title: 'Truy vấn của dashboard',
      in: `SELECT id, tenant, severity, last_seen FROM alerts
WHERE status IN ('new', 'in_progress')
ORDER BY severity_rank DESC, last_seen DESC LIMIT 50;`,
      out: `Dùng chỉ mục (status, severity_rank, last_seen); không quét cả bảng` },
    { title: 'Tìm alert cũ gần nghĩa với alert đang mở (pgvector)',
      in: `Alert alr-0192: "Brute-force đăng nhập từ 203.0.113.45", tenant acme`,
      out: `SELECT id, title, status, resolution_note,
       embedding <=> $1 AS distance          -- <=> là khoảng cách cosine
FROM alerts
WHERE id <> $2 AND status IN ('resolved', 'false_positive')
ORDER BY embedding <=> $1
LIMIT 3;

   id    |                 title                  |     status      | distance
---------+----------------------------------------+-----------------+----------
 alr-0144| Brute-force đăng nhập từ 198.51.100.22 | resolved        |    0.071
 alr-0097| Brute-force đăng nhập từ 203.0.113.45  | false_positive  |    0.088
 alr-0151| Dò mật khẩu trên nhiều tenant          | resolved        |    0.219

→ alr-0097 từng là báo động giả với chính IP này; analyst xem ghi chú trước khi điều tra lại` },
  ],
};
