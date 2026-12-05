// Tầng mô hình: phần request cần tới LLM. Tắt công tắc để xem sự cố LiteLLM.
// GIẢ ĐỊNH: 18% số request cần gọi mô hình. Chưa có số đo thật.
Object.assign(P, { llmShare: 18, litellmUp: true });

STAGES.push(function stageLitellm(f) {
  const need = f.db * P.llmShare / 100;
  if (P.litellmUp) { f.llm = need; f.llmFail = 0; }
  else { f.llm = 0; f.llmFail = need; f.failed += need; f.rest = Math.max(0, f.rest - need); }
});
