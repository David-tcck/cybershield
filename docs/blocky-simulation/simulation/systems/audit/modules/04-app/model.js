// Sức xử lý của chính service. GIẢ ĐỊNH: mỗi bản chạy phục vụ 120 đơn vị việc mỗi giây.
Object.assign(P, { pods: 3, perPod: 120, auto: false });
STAGES.push((f) => {
  f.pods = P.auto ? Math.max(P.pods, Math.ceil(f.rest / P.perPod)) : P.pods;
  f.cap = f.pods * P.perPod;
  f.work = Math.min(f.rest, f.cap);
  f.util = f.cap > 0 ? f.rest / f.cap : 0;
  f.failed += Math.max(0, f.rest - f.cap);
  f.rest = f.work;
  f.wait += f.util > 1 ? Math.min(30, (f.util - 1) * 2.5) : f.util * 0.06;
  for (let i = 0; i < MAX_LANES; i++) S.laneQ[i] = Math.min(1.4, f.util);
});
