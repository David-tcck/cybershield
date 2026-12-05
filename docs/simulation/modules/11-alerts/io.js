// Đầu vào, đầu ra và ví dụ của module "alerts". Mọi dữ liệu ví dụ là dữ liệu giả lập.
// in / out: [[tên, mô tả]] (mô tả được phép dùng <code>…</code>). examples: [{ title, in, out }] — in/out là chữ thường, hiển thị nguyên văn.
INFO.alerts.io = {
  in: [
    ['Upsert alert từ detection-worker', 'Tạo mới hoặc cập nhật lần cuối thấy, số lần xuất hiện, bằng chứng.'],
    ['Thao tác của đội vận hành qua API', 'Nhận xử lý, đóng, đánh dấu báo động giả, ghi chú; bật / tắt và sửa rule.'],
    ['Bảng tra tenant', 'Làm mới định kỳ từ sổ đăng ký tenant của Blocky.'],
  ],
  out: [
    ['Danh sách và chi tiết alert', 'Cho API và cho Grafana (nguồn dữ liệu PostgreSQL).'],
    ['Danh sách rule đang bật', 'Cho detection-worker.'],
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
  ],
};
