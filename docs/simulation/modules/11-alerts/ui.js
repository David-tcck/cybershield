// Số liệu, kích thước khối và lời diễn giải của module. alertsOpen() do module detector cung cấp.
HUDS.push(() => {
  $('tAlert').textContent = alertsOpen();
  alertBox.scale.setScalar(1 + Math.min(0.5, alertsOpen() / ATTACKERS * 0.5));
});
STORIES.push(() => [{ level: 'note', html: `<p class="muted">Chống bão alert: ${fmt(S.tot.attack)} event tấn công đã xử lý chỉ tạo ra <b style="color:#f97316">${alertsOpen()} alert</b> trong PostgreSQL, vì mỗi bộ (rule, tenant, đối tượng) gộp theo fingerprint và có cooldown trên Redis.</p>` }]);
