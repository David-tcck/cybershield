// Số liệu và lời diễn giải của module.
HUDS.push((r) => {
  $('sAcc').textContent = fmt(r.acc);
  $('cKafka').textContent = `${P.brokers} broker · ${P.parts} partition`; cls($('cKafka'), r.kafkaFull ? 'bad' : '');
});
STORIES.push((r) => (P.hot >= 20 && !P.subkey && r.hotPart > r.pc * 1.1) ? [{ level: 'main', html: `<p><b class="warn">Tenant ồn ào:</b> một tenant chiếm ${P.hot}% lưu lượng và toàn bộ dồn vào một partition (${fmt(r.hotPart)}/giây, trong khi một worker chỉ xử lý ${fmt(r.pc)}/giây). Các tenant khác vẫn được xử lý bình thường; chỉ alert của tenant này đến trễ. Thêm worker không cứu được làn này. <b>Thử bật “Khóa partition = tenant + IP”</b> ở bảng bên trái.</p>` }] : []);
STORIES.push((r) => (P.hot >= 20 && P.subkey) ? [{ level: 'note', html: `<p class="muted">Khóa partition đang là tenant + IP: tenant ồn ào được trải ra nhiều partition nên không nghẽn một làn. Đổi lại, event của cùng một tenant không còn đúng thứ tự tuyệt đối; bộ đếm trên Redis vẫn đúng vì không phụ thuộc thứ tự.</p>` }] : []);
