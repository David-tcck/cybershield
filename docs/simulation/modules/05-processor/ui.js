// Số liệu và lời diễn giải của module.
HUDS.push((r) => {
  $('cCons').textContent = `${P.cons} bản ≈ ${fmt(r.capProc)}/giây`; cls($('cCons'), r.acc > r.capProc ? 'warn' : '');
  $('sLagP').textContent = fmt(r.lagP); setBar('bLagP', r.lagP / Math.max(1, r.capProc * 30));
});
STORIES.push((r) => (r.lagP + r.lagD > r.capProc * 2) ? [{ level: 'main', html: `<p><b class="warn">Kafka đang tồn ${fmt(r.lagP + r.lagD)} message.</b> Kafka giữ chúng trên đĩa nên không mất dữ liệu, nhưng cái giá là alert đến trễ khoảng ${fmtWait(r.wait)} ở partition chậm nhất. Worker hiện xử lý tối đa ${fmt(r.capProc)}/giây (${Math.min(P.cons, P.parts)} bản hữu ích × ${nf.format(P.cap)}).${P.auto ? ' Auto scaling đang thêm worker.' : ' Hãy bật auto scaling hoặc tăng số worker.'}</p>` }] : []);
STORIES.push(() => (P.cons > P.parts) ? [{ level: 'note', html: `<p class="muted">Có ${P.cons} worker nhưng chỉ ${P.parts} partition: ${P.cons - P.parts} worker ngồi không. Muốn song song hơn phải tăng partition.</p>` }] : []);
