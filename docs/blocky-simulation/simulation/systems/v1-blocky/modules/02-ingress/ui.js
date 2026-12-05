// Số liệu, màu khối và lời diễn giải của module ingress.
HUDS.push((r) => {
  $('sBlocked').textContent = fmt(r.blocked); cls($('sBlocked'), r.blocked > 1 ? 'bad' : '');
  ingressBox.material.color.set(0x38bdf8).lerp(cRed, Math.min(1, r.blocked / Math.max(1, r.inn)));
});
STORIES.push((r) => (r.blocked > 1) ? [{ level: 'main', html: `<p><b class="bad">Ingress đang chặn ${fmt(r.blocked)} request/giây</b> vì vượt trần ${nf.format(P.rateLimit)}/giây. Đây là chặn rẻ nhất, chưa pod nào bị đánh thức, nhưng người dùng thật cũng bị chặn chung vì giới hạn này tính theo cả cụm chứ không theo tenant. Thử nới trần, hoặc đặt quota theo tenant ở Tyk để chỉ siết đúng tenant đang gây tải.</p>` }] : []);
