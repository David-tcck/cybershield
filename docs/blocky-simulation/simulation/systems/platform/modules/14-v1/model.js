// Phiên bản 1 vẫn phục vụ phần lưu lượng của nó, và vẫn bị phiên bản 2 tra cứu.
STAGES.push((f) => { f.v1Lookups = f.agentTurns * 3; });   // GIẢ ĐỊNH: khoảng 3 điểm gọi sang blocky mỗi lượt agent
