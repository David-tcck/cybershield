HUDS.push((r) => { $('mIngest').textContent = fmt(r.ingest); });
STORIES.push((r) => r.ingest > 300 ? [{ level: 'note', html: `<p class="muted">Đường ống nạp đang chạy ${fmt(r.ingest)} chặng mỗi giây. Phần này chạy nền qua Restate, nên nó tranh pool kết nối với đường trả lời người dùng nhưng không chặn đường đó.</p>` }] : []);
