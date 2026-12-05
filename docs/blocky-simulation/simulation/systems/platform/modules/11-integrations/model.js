// Lời gọi ra hệ thống bên ngoài, sinh ra từ công cụ mà agent dùng. GIẢ ĐỊNH: 18% lượt gọi công cụ đi ra ngoài.
STAGES.push((f) => { f.conn = f.toolCalls * 0.18 + f.auto * 0.3; });
