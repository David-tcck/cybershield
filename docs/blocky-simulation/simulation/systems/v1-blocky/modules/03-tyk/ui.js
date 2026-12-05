// Số liệu, màu khối và lời diễn giải của module Tyk.
HUDS.push((r) => {
  $('sQuota').textContent = P.quota > 0 ? fmt(r.quotaHit) : 'quota tắt';
  cls($('sQuota'), r.quotaHit > 1 ? 'warn' : '');
  tykBox.material.color.set(P.quota > 0 ? 0x22c55e : 0x818cf8);
});
STORIES.push((r) => (P.quota > 0 && r.quotaHit > 1) ? [{ level: 'note', html: `<p><b class="ok">Quota đang làm đúng việc của nó.</b> Tyk chặn ${fmt(r.quotaHit)} request/giây của riêng tenant ồn ào, các tenant còn lại đi qua bình thường. Đây là khác biệt giữa giới hạn ở ingress (theo IP, chặn nhầm) và quota ở Tyk (theo tenant, chặn đúng).</p>` }] : []);
