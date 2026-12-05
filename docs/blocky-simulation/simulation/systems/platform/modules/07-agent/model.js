// Sức xử lý của bộ chạy agent. GIẢ ĐỊNH: mỗi bản chạy phục vụ 14 lượt agent mỗi giây.
Object.assign(P, { pods: 6, perPod: 14, auto: false, toolsPerTurn: 2.1 });
STAGES.push((f) => {
  f.pods = P.auto ? Math.max(P.pods, Math.ceil(f.rest / P.perPod)) : P.pods;
  f.cap = f.pods * P.perPod;
  f.agentTurns = Math.min(f.rest, f.cap);
  f.util = f.cap > 0 ? f.rest / f.cap : 0;
  const overflow = Math.max(0, f.rest - f.cap);
  f.failed += overflow;
  f.rest = f.agentTurns;
  f.toolCalls = f.agentTurns * P.toolsPerTurn;
  f.wait += f.util > 1 ? Math.min(30, (f.util - 1) * 2.5) : f.util * 0.08;
  for (let i = 0; i < MAX_LANES; i++) S.laneQ[i] = Math.min(1.4, f.util * (i === 0 ? 1 + f.hotShare * 2 : 1));
});
