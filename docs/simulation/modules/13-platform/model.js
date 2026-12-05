// Tầng mô hình: tự co giãn số worker theo lag của Kafka (đề xuất: KEDA).
// Hướng tới 70% công suất, mỗi nhịp thêm tối đa 25% số bản; giảm chậm và thận trọng.
// Thời gian được nén lại để dễ quan sát; trên cụm thật mỗi nhịp thường mất khoảng một đến vài phút.
Object.assign(P, { auto: false });
S.scaleTimer = 0; S.scaling = '';
RESETS.push(() => { S.scaleTimer = 0; S.scaling = ''; });

STAGES.push(function stageAutoscale(f) {
  if (!P.auto || (S.scaleTimer += f.dt) < 1.5) return;
  S.scaleTimer = 0;
  const move = (cur, want, max) => {
    want = Math.max(2, Math.min(max, want));
    if (want > cur) return Math.min(want, cur + Math.max(1, Math.ceil(cur * 0.25)));
    if (want < cur * 0.6) return Math.max(want, cur - Math.max(1, Math.floor(cur * 0.1)));
    return cur;
  };
  const backlog = f.lagP + f.lagD > f.capProc * 5 ? 1.25 : 1;       // có tồn đọng thì xin thêm để xử lý bù
  const cons = move(P.cons, Math.ceil(f.acc * backlog / (P.cap * 0.7)), P.parts);
  S.scaling = cons !== P.cons ? `worker ${P.cons} → ${cons} bản` : '';
  if (S.scaling) { P.cons = cons; syncInputs(); }
});
