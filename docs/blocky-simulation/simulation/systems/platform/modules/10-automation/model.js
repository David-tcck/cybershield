// Bước tự động chạy nền, phần lớn không do người dùng gõ. GIẢ ĐỊNH toàn bộ.
Object.assign(P, { autoSteps: 40 });
STAGES.push((f) => { f.auto = P.autoSteps + f.agentTurns * 0.05; });
