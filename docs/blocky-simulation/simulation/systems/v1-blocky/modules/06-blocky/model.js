// Tầng mô hình: sức xử lý dùng chung, hàng chờ, bộ nhớ tạm, và mức chiếm chỗ theo từng làn tenant.
// GIẢ ĐỊNH: mỗi worker xử lý khoảng 60 request/giây (phần lớn endpoint là đọc, nhiều cái trả từ cache). Repo không chứa số đo nào về việc này.
Object.assign(P, { pods: 6, workers: 4, cacheHit: 25, auto: false });
const PER_WORKER = 60;

STAGES.push(function stageBlocky(f) {
  const need = f.rest;
  f.pods = P.auto ? Math.max(P.pods, Math.ceil(need / Math.max(1, P.workers * PER_WORKER))) : P.pods;
  f.cap = f.pods * P.workers * PER_WORKER;
  f.util = need / Math.max(1, f.cap);
  f.overflow = Math.max(0, need - f.cap);
  f.failed += f.overflow;
  f.rest -= f.overflow;
  f.wait += f.util > 0.7 ? Math.min(8, (f.util - 0.7) * 2.2) : 0.01;
  f.cached = f.rest * P.cacheHit / 100;
  f.db = f.rest - f.cached;

  // Mức chiếm chỗ của từng làn tenant. Làn 0 là tenant ồn ào.
  const share0 = (P.hot / 100) || (1 / V);
  const shareOther = (1 - P.hot / 100) / Math.max(1, V - 1);
  for (let i = 0; i < MAX_LANES; i++) S.laneQ[i] = Math.min(1, f.util * (i === 0 ? share0 : shareOther) * V);
});

RESETS.push(() => { for (let i = 0; i < MAX_LANES; i++) S.laneQ[i] = 0; });
