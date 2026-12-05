// Số liệu và độ đậm của khối theo số message hỏng (số này do module processor cộng vào S.tot.dlq).
HUDS.push(() => {
  $('tDlq').textContent = fmt(S.tot.dlq);
  dlqBox.material.opacity = 0.35 + Math.min(0.5, S.tot.dlq / 2000);
});
