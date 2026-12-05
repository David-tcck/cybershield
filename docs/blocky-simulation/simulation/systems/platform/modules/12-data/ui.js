HUDS.push((r) => {
  $('mDb').textContent = fmt(r.dbQ); $('mEvt').textContent = fmt(r.evts);
  setBar('bDb', r.dbCap > 0 ? r.dbQ / r.dbCap : 0);
  cls($('mDb'), r.dbOver > 0 ? 'bad' : '');
});
STORIES.push((r) => r.dbOver > 0 ? [{ level: 'main', html: `<p><b class="bad">Pool kết nối database đã cạn.</b> Cần ${fmt(r.dbQ)} truy vấn/giây nhưng pool chỉ kham ${fmt(r.dbCap)}, nên ${fmt(r.dbOver)}/giây phải xếp hàng và độ trễ cộng thêm. Nâng kích thước pool, hoặc giảm số truy vấn mỗi lượt, hoặc tăng tỉ lệ trả từ bộ nhớ tạm.</p>` }] : []);
