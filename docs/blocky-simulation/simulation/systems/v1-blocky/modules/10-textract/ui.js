// Số liệu và lời diễn giải của module textract.
HUDS.push((r) => {
  $('sIngest').textContent = nf.format(P.uploads) + '/phút';
  texBox.material.color.set(0xa78bfa).lerp(cRed, Math.min(1, P.uploads / 400));
});
STORIES.push(() => (P.uploads > 120) ? [{ level: 'note', html: `<p><b class="warn">Đang nạp ${nf.format(P.uploads)} tài liệu mỗi phút.</b> Hàng đợi dùng chung cho mọi tenant, nên một đợt tải lên lớn của một khách hàng làm tài liệu của khách hàng khác phải chờ. Việc này không làm chậm chat, vì nó chạy ngoài đường đi của request.</p>` }] : []);
