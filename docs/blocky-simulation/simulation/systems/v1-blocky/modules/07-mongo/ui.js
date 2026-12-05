// Số liệu, màu khối và lời diễn giải của module MongoDB.
HUDS.push((r) => {
  $('sMongoQ').textContent = fmt(r.mongoQ);
  $('sMongoCap').textContent = fmt(r.mongoCap);
  setBar('barMongo', Math.min(1, r.mongoQ / Math.max(1, r.mongoCap)));
  mongoBox.material.color.set(0x4ade80).lerp(cRed, Math.min(1, r.mongoQ / Math.max(1, r.mongoCap) - 0.4));
});
STORIES.push((r) => (r.mongoOver > 1) ? [{ level: 'main', html: `<p><b class="bad">Pool kết nối Mongo đã cạn.</b> Cần ${fmt(r.mongoQ)} truy vấn/giây nhưng ${r.pods} pod × ${P.mongoPool} kết nối chỉ chịu được ${fmt(r.mongoCap)}/giây. Pool dùng chung cho mọi database, nên mọi tenant cùng chờ chứ không riêng tenant nào. Tăng kích thước pool, hoặc thêm pod, hoặc giảm số truy vấn mỗi request.</p>` }] : []);
