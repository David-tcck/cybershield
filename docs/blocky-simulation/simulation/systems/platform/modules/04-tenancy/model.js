// Không phân giải được tenant. GIẢ ĐỊNH: 0,1% lưu lượng.
STAGES.push((f) => {
  f.tenantMiss = f.rest * 0.001;
  f.rest = Math.max(0, f.rest - f.tenantMiss);
});
