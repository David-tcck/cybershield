// Số liệu, màu khối và lời diễn giải của module.
HUDS.push((r) => {
  $('sKept').textContent = fmt(r.kept);
  $('sSkip').textContent = fmt(r.skip);
  $('sDropA').textContent = fmt(r.drop); cls($('sDropA'), r.drop > 1 ? 'bad' : '');
  alloyBox.material.color.set(0xfbbf24).lerp(cRed, Math.min(1, r.drop / Math.max(1, r.kept)));
});
STORIES.push((r) => (r.drop > 1) ? [{ level: 'main', html: `<p><b class="bad">Alloy đang bỏ ${fmt(r.drop)} dòng log/giây ở nhánh bảo mật</b> vì Kafka không nhận kịp (${P.brokers} broker ≈ ${fmt(r.capKafka)}/giây). Loki vẫn nhận đủ, nên vận hành không bị ảnh hưởng, nhưng CyberShield đang mù một phần. Cần thêm broker, hoặc siết bộ lọc để giữ ít log hơn.</p>` }] : []);
