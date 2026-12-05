// Đầu vào, đầu ra và ví dụ của module "store". Mọi dữ liệu ví dụ là dữ liệu giả lập.
// in / out: [[tên, mô tả]] (mô tả được phép dùng <code>…</code>). examples: [{ title, in, out }] — in/out là chữ thường, hiển thị nguyên văn.
INFO.store.io = {
  in: [
    ['Lô event đã chuẩn hóa', 'Từ normalizer, mỗi lô một giao dịch.'],
    ['Truy vấn', 'Từ API của CyberShield và từ Grafana: lọc theo tenant, thời gian, user_id, IP, loại event.'],
    ['Lịch tạo và bỏ phân vùng', 'Tạo trước phân vùng của ngày mới; bỏ phân vùng quá thời hạn giữ.'],
  ],
  out: [
    ['Kết quả tìm kiếm có phân trang', 'Event khớp, sắp theo thời gian, phân trang theo con trỏ.'],
    ['Kết quả tổng hợp', 'Đếm theo thời gian, theo tenant, top IP — cho dashboard.'],
    ['Bằng chứng kèm alert', 'Các event có <code>event_id</code> nằm trong danh sách bằng chứng của một alert.'],
  ],
  examples: [
    { title: 'Tìm các lần bị từ chối quyền của một tenant trong 15 phút',
      in: `SELECT event_id, occurred_at, user_id, action
FROM events
WHERE tenant = 'acme'
  AND event_type = 'authorization_failure'
  AND occurred_at >= '2026-12-05T08:00:00Z'
  AND occurred_at <  '2026-12-05T08:15:00Z'
ORDER BY occurred_at DESC
LIMIT 2;`,
      out: `  event_id       |        occurred_at         | user_id |   action
-----------------+----------------------------+---------+-----------
 blocky-b7f3c0de | 2026-12-05 08:15:02.114+00 | u-4821  | kb.export
 blocky-a91e44b2 | 2026-12-05 08:14:58.870+00 | u-4821  | kb.export

EXPLAIN: chỉ quét phân vùng events_2026_12_05,
dùng chỉ mục (tenant, occurred_at DESC)` },
    { title: 'Bỏ dữ liệu quá hạn giữ (tên phân vùng là ví dụ)',
      in: `Job hằng ngày, thời hạn giữ đề xuất 30 ngày`,
      out: `ALTER TABLE events DETACH PARTITION events_2026_11_05;
DROP TABLE events_2026_11_05;

→ xóa cả ngày trong vài giây, không cần quét hay VACUUM bảng chính` },
  ],
};
