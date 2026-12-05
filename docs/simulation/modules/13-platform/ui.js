// Số liệu và lời diễn giải của module.
HUDS.push(() => {
  $('cAuto').textContent = P.auto ? (S.scaling ? 'đang co giãn' : 'bật, ổn định') : 'tắt'; cls($('cAuto'), P.auto ? 'ok' : '');
});
STORIES.push(() => (S.scaling ? [{ level: 'main', html: `<p><b class="ok">Auto scaling:</b> ${S.scaling}. Thời gian trong mô phỏng được nén lại; trên cụm thật mỗi nhịp thường mất khoảng một đến vài phút.</p>` }] : []));
