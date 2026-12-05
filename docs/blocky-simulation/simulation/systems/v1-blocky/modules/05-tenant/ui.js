// Số liệu, màu khối và lời diễn giải của module phân giải tenant.
HUDS.push((r) => {
  $('sTenants').textContent = nf.format(P.tenants);
  $('sMiss').textContent = fmt(r.tenantMiss); cls($('sMiss'), r.tenantMiss > 0.5 ? 'bad' : '');
  tenantBox.material.color.set(0xf472b6).lerp(cRed, Math.min(1, P.hot / 100));
});
STORIES.push((r) => (P.hot >= 40 && P.quota === 0) ? [{ level: 'main', html: `<p><b class="bad">Một tenant đang chiếm ${P.hot}% lưu lượng của cả cụm.</b> Hạ tầng không có gì ngăn chuyện này: ${nf.format(P.tenants)} tenant dùng chung đúng ${P.pods} pod blocky, chỉ dữ liệu là tách riêng. Mọi tenant khác chậm theo dù họ không làm gì. Thử bật quota theo tenant ở Tyk, đó là lớp duy nhất trên đường đi phân biệt được tenant trước khi request chạm vào pod.</p>` }] : []);
