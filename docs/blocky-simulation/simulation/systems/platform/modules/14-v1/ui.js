HUDS.push((r) => { $('mV1').textContent = fmt(r.v1); $('mV1Look').textContent = fmt(r.v1Lookups); });
STORIES.push((r) => r.v1Lookups > 0 ? [{ level: 'note', html: `<p class="muted">Phiên bản 2 vẫn tra sang blocky khoảng ${fmt(r.v1Lookups)} lần mỗi giây (giả định khoảng ba điểm gọi mỗi lượt agent). Chừng nào những đường này còn, blocky chưa tắt được.</p>` }] : []);
