// Lượt tra tri thức sinh ra từ lượt agent. GIẢ ĐỊNH: 62% lượt có tra, mỗi lượt 2,4 truy vấn.
Object.assign(P, { kbShare: 62 });
STAGES.push((f) => { f.kbQ = f.agentTurns * (P.kbShare / 100) * 2.4; });
