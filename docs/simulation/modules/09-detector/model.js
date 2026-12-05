// Tầng mô hình: detection-worker đọc topic normalized, đếm trên Redis theo tenant, gộp alert vào PostgreSQL.
const ATTACKERS = 40, THRESHOLD = 10;      // giả định: 40 đối tượng tấn công, rule ngưỡng 10

STAGES.push(function stageDetect(f) {
  let processed = 0, lagD = 0, worst = 0;
  for (let i = 0; i < P.parts; i++) {
    const done = Math.min(S.normQ[i], f.pc * f.dt);              // detection-worker: đánh giá rule
    S.normQ[i] -= done; processed += done;
    lagD += S.normQ[i];
    worst = Math.max(worst, (S.rawQ[i] + S.normQ[i]) / f.pc);    // thời gian chờ ở partition chậm nhất
  }
  f.proc = processed / f.dt; f.lagD = lagD; f.wait = worst;
  S.tot.proc += processed; S.tot.attack += processed * RATE.attack;
});

// Nhiều event tấn công chỉ ra một alert cho mỗi cặp (rule, IP): gộp theo fingerprint + cooldown.
const alertsOpen = () => Math.min(ATTACKERS, Math.floor(S.tot.attack / (THRESHOLD * 3)));
