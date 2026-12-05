// Tầng mô hình: gắn tenant cho từng request, và tính phần lưu lượng thuộc tenant ồn ào.
// GIẢ ĐỊNH: 0,1% request không phân giải được tenant. Chưa có số đo thật.
STAGES.push(function stageTenant(f) {
  f.tenantMiss = f.rest * RATE.tenantMiss;
  f.rest -= f.tenantMiss;
  f.failed += f.tenantMiss;
  f.hotShare = P.hot / 100;
});
