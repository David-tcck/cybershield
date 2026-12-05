// Đầu vào, đầu ra và ví dụ của module "store". Mọi dữ liệu ví dụ là dữ liệu giả lập.
// in / out: [[tên, mô tả]] (mô tả được phép dùng <code>…</code>). examples: [{ title, in, out }] — in/out là chữ thường, hiển thị nguyên văn.
INFO.store.io = {
  in: [
    ['Lô event đã chuẩn hóa', 'Từ normalizer qua Bulk API.'],
    ['Truy vấn', 'Từ API của CyberShield và từ Grafana: lọc theo tenant, thời gian, user_id, IP, loại event.'],
  ],
  out: [
    ['Kết quả tìm kiếm có phân trang', 'Event khớp, sắp theo thời gian.'],
    ['Kết quả tổng hợp', 'Đếm theo thời gian, theo tenant, top IP — cho dashboard.'],
  ],
  examples: [
    { title: 'Tìm các lần bị từ chối quyền của một tenant trong 15 phút',
      in: `GET cybershield-events-2026.12.05/_search
{ "query": { "bool": { "filter": [
    { "term":  { "tenant": "acme" } },
    { "term":  { "event_type": "authorization_failure" } },
    { "range": { "occurred_at": { "gte": "2026-12-05T08:00:00Z", "lte": "2026-12-05T08:15:00Z" } } } ] } },
  "sort": [ { "occurred_at": "desc" } ], "size": 2 }`,
      out: `{ "hits": { "total": { "value": 37 }, "hits": [
  { "_id": "blocky-b7f3c0de", "_source": { "tenant": "acme", "user_id": "u-4821", "action": "kb.export", "occurred_at": "2026-12-05T08:15:02.114Z" } },
  { "_id": "blocky-a91e44b2", "_source": { "tenant": "acme", "user_id": "u-4821", "action": "kb.export", "occurred_at": "2026-12-05T08:14:58.870Z" } }
] } }` },
  ],
};
