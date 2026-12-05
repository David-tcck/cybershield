// Số liệu, màu khối và lời diễn giải của module.
HUDS.push((r) => {
  $('cPg').textContent = fmt(P.pgcap) + '/giây'; cls($('cPg'), r.pgLimited ? 'bad' : '');
  $('sPg').textContent = fmt(r.proc);
  storeBox.material.color.set(0x22c55e).lerp(cRed, r.pgLimited ? 0.75 : 0);
});

STORIES.push((r) => (r.pgLimited) ? [{ level: 'main', html: `<p><b class="bad">PostgreSQL là nút thắt, không phải worker.</b> ${Math.min(P.cons, P.parts)} worker gộp lại xử lý được ${fmt(P.cap * Math.min(P.cons, P.parts))}/giây, nhưng tất cả cùng ghi vào một database có trần giả định ${fmt(P.pgcap)}/giây. Thêm worker không giúp gì. Cách duy nhất là <b>giữ ít log hơn</b> ở Alloy, hoặc chấp nhận một kho khác cho event.</p>` }] : []);
