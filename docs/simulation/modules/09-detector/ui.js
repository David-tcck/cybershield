// Số liệu của module.
HUDS.push((r) => {
  $('sLagD').textContent = fmt(r.lagD); setBar('bLagD', r.lagD / Math.max(1, r.capProc * 30));
  $('sWait').textContent = fmtWait(r.wait); cls($('sWait'), r.wait > 30 ? 'bad' : r.wait > 2 ? 'warn' : 'ok');
});
