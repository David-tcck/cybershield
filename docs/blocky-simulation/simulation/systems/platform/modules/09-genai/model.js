// Lượt gọi mô hình. GIẢ ĐỊNH: mỗi lượt agent gọi mô hình 1,6 lần.
Object.assign(P, { litellmUp: true, llmPerTurn: 1.6 });
STAGES.push((f) => {
  f.llm = f.agentTurns * P.llmPerTurn;
  if (!P.litellmUp) { f.llmFail = f.llm; f.llm = 0; f.failed += f.agentTurns; f.rest = 0; }
});
