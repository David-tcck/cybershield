// Tầng mô hình: quota theo tenant. Đặt 0 để tắt (mặc định, giống hiện trạng).
// GIẢ ĐỊNH: quota áp cho tenant ồn ào trong mô phỏng. Chưa có quota thật nào được đo.
Object.assign(P, { quota: 0 });

STAGES.push(function stageTyk(f) {
  f.quotaHit = 0;
  if (P.quota > 0 && P.hot > 0) {
    const hotRps = f.rest * P.hot / 100;
    f.quotaHit = Math.max(0, hotRps - P.quota);
    f.blocked += f.quotaHit;
    f.rest -= f.quotaHit;
  }
});
