// Số liệu, màu khối và lời diễn giải của module Alloy và Loki.
HUDS.push((r) => {
  $('sLog').textContent = fmt(r.logLines);
  alloyBox.material.color.set(0x22c55e).lerp(cRed, Math.min(1, r.logLines / 400000));
});
STORIES.push((r) => (r.logLines > 120000) ? [{ level: 'note', html: `<p><b class="warn">${fmt(r.logLines)} dòng log mỗi giây.</b> Loki chịu được vì nó chỉ đánh chỉ mục phần nhãn, nội dung thì nén rồi cất vào kho rẻ. Nếu lấy tenant làm nhãn, số luồng sẽ nhân lên theo số tenant và chỉ mục sẽ nổ. Đó là lý do tenant nằm trong nội dung chứ không phải nhãn.</p>` }] : []);
