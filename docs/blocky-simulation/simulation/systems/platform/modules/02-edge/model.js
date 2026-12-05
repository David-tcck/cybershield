// Giới hạn tốc độ ở biên và quota theo tenant. GIẢ ĐỊNH: ngưỡng và tỉ lệ.
Object.assign(P, { edgeLimit: 2600, quotaOn: true });
STAGES.push((f) => {
  const over = Math.max(0, f.rest - P.edgeLimit);
  const quota = P.quotaOn ? f.rest * f.hotShare * 0.45 : 0;   // phần của tenant ồn ào bị quota cắt
  f.blocked = over + quota;
  f.rest = Math.max(0, f.rest - f.blocked);
});
