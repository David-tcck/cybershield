HUDS.push((r) => {
  $('mPods').textContent = nf.format(r.pods); $('mWork').textContent = fmt(r.work);
  $('mUtil').textContent = Math.round(r.util * 100) + '%'; cls($('mUtil'), r.util > 1 ? 'bad' : r.util > 0.8 ? 'warn' : '');
  setBar('bApp', r.util);
  m_app.material.color.copy(cGreen).lerp(cRed, Math.min(1, Math.max(0, r.util - 0.5) / 0.6));
});
STORIES.push((r) => r.util > 1 ? [{ level: 'main', html: `<p><b class="bad">Service quá tải.</b> ${fmt(r.inn)} lời gọi/giây vào, nhưng ${nf.format(r.pods)} bản chạy chỉ kham ${fmt(r.cap)}/giây, nên ${fmt(r.failed)}/giây hỏng và độ trễ xếp hàng lên ${fmtWait(r.wait)}. Bật tự co giãn hoặc tăng số bản chạy.</p>` }] : []);
