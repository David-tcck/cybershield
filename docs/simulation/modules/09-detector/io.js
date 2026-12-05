// Đầu vào, đầu ra và ví dụ của module "detector". Mọi dữ liệu ví dụ là dữ liệu giả lập.
// in / out: [[tên, mô tả]] (mô tả được phép dùng <code>…</code>). examples: [{ title, in, out }] — in/out là chữ thường, hiển thị nguyên văn.
INFO.detector.io = {
  in: [
    ['Message từ <code>security-events-normalized</code>', 'Event theo schema chung, có tenant.'],
    ['Danh sách rule đang bật', 'Từ PostgreSQL: loại rule, điều kiện lọc, khóa gộp, cửa sổ, ngưỡng, ngưỡng riêng theo tenant nếu có.'],
    ['Bộ đếm cửa sổ trượt', 'Đọc và ghi trên Redis theo khóa (rule, tenant, đối tượng).'],
  ],
  out: [
    ['Alert trong PostgreSQL', 'Tạo mới, hoặc tăng số lần xuất hiện của alert đang mở có cùng fingerprint.'],
    ['Thông báo', 'Alert mới được đẩy tới kênh của đội vận hành (qua module API + Grafana).'],
    ['Không có gì', 'Phần lớn event không làm rule nào vượt ngưỡng; chỉ bộ đếm được cập nhật.'],
  ],
  examples: [
    { title: 'Rule xuyên tenant: một IP đăng nhập sai trên từ 5 tenant trong 10 phút',
      in: `Rule: { "rule_type": "distinct_count",
        "filter": { "event_type": "authentication_failure" },
        "aggregation_key": "src_ip", "distinct_field": "tenant",
        "window_seconds": 600, "threshold": 5, "severity": "high", "scope": "cross_tenant" }

Event: 203.0.113.45 đăng nhập sai ở tenant "delta" (trước đó trong 10 phút: acme, beta, cedar, corex)`,
      out: `{ "rule_name": "Dò mật khẩu trên nhiều tenant",
  "severity": "high",
  "tenant": null,
  "source_entities": { "src_ip": "203.0.113.45" },
  "matched_values": { "distinct_tenants": 5, "threshold": 5, "window_seconds": 600,
                      "tenants": ["acme", "beta", "cedar", "corex", "delta"] },
  "evidence_event_ids": ["zitadel-1f0a…", "…"],
  "fingerprint": "cross-tenant-login|203.0.113.45" }` },
    { title: 'Rule theo tenant: export hàng loạt',
      in: `Rule: từ 50 lần gọi action "kb.export" của cùng (tenant, user_id) trong 5 phút
Event thứ 50 của (acme, u-4821)`,
      out: `Alert "Export hàng loạt" · tenant = "acme" · user_id = "u-4821" · count = 50
Lần thứ 51, 52… trong lúc alert còn mở → không tạo alert mới, chỉ tăng số lần xuất hiện` },
  ],
};
