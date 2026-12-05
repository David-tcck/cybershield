// Tầng mô hình: normalizer đọc topic raw, chuẩn hóa, ghi Elasticsearch, đẩy sang topic normalized.
Object.assign(P, { cons: 3, cap: 4000 });
const partCap = () => P.cap * Math.min(1, P.cons / P.parts);     // sức xử lý trên mỗi partition; worker hữu ích tối đa = số partition

RESETS.push(() => { S.normQ = new Float64Array(P.parts); });

STAGES.push(function stageProcessor(f) {
  f.pc = partCap(); f.capProc = P.cap * Math.min(P.cons, P.parts);
  let lagP = 0;
  for (let i = 0; i < P.parts; i++) {
    const moved = Math.min(S.rawQ[i], f.pc * f.dt);
    S.rawQ[i] -= moved;
    S.tot.dlq += moved * RATE.poison;                            // log không xử lý được → dead-letter topic
    S.normQ[i] += moved * (1 - RATE.poison);
    lagP += S.rawQ[i];
  }
  f.lagP = lagP;
});
