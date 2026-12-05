// Số liệu, màu khối và lời diễn giải của module blocky.
HUDS.push((r) => {
  $('sPods').textContent = `${r.pods} × ${P.workers}`;
  $('sCap').textContent = fmt(r.cap);
  $('sUtil').textContent = Math.round((r.util || 0) * 100) + '%'; cls($('sUtil'), r.util > 1 ? 'bad' : r.util > 0.75 ? 'warn' : '');
  $('sCached').textContent = fmt(r.cached);
  setBar('barPool', Math.min(1, r.util || 0));
  blockyBox.material.color.set(0xfbbf24).lerp(cRed, Math.min(1, Math.max(0, (r.util - 0.6) / 0.6)));
});
STORIES.push((r) => (r.overflow > 1) ? [{ level: 'main', html: `<p><b class="bad">Pod blocky quá tải: hỏng ${fmt(r.overflow)} request/giây.</b> ${r.pods} pod × ${P.workers} worker chỉ chịu được khoảng ${fmt(r.cap)}/giây, trong khi đang nhận ${fmt(r.inn)}/giây. Vì là monolith nên không tăng riêng phần đang bận được, chỉ nhân cả khối. Thử bật tự co giãn, hoặc tăng số pod.</p>` }] : (r.util > 0.8) ? [{ level: 'note', html: `<p><b class="warn">Sức chứa đang dùng ${Math.round(r.util * 100)}%.</b> Độ trễ xếp hàng đã lên ${fmtWait(r.wait)}. Còn chịu được, nhưng không còn chỗ cho một đợt tăng đột ngột.</p>` }] : []);
