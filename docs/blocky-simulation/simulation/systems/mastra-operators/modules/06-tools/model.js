// Lượt gọi công cụ sinh ra từ lượt agent. GIẢ ĐỊNH: mỗi lượt dùng 2,1 công cụ.
Object.assign(P, { toolsPerTurn: 2.1 });
STAGES.push((f) => { f.toolCalls = f.work * P.toolsPerTurn; });
