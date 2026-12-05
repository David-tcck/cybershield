// Số liệu, màu khối và lời diễn giải của module PostgreSQL.
HUDS.push((r) => {
  $('sPgQ').textContent = fmt(r.pgQ);
  $('sPgCap').textContent = fmt(r.pgCap);
  setBar('barPg', Math.min(1, r.pgQ / Math.max(1, r.pgCap)));
  pgBox.material.color.set(0x22d3ee).lerp(cRed, Math.min(1, r.pgQ / Math.max(1, r.pgCap) - 0.4));
});
STORIES.push((r) => (r.pgOver > 1) ? [{ level: 'main', html: `<p><b class="bad">PostgreSQL quá tải vì tìm kiếm vector.</b> ${P.vectorShare}% số truy vấn là tìm theo ý nghĩa, mỗi cái nặng gấp khoảng 5 lần truy vấn thường, nên chúng chiếm phần lớn sức chứa. Giảm tỉ lệ tìm kiếm vector, tăng pool, hoặc nhớ tạm kết quả của những câu hỏi hay lặp lại.</p>` }] : []);
