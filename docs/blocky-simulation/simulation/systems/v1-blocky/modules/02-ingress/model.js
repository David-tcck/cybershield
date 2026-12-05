// Tầng mô hình: ingress chặn phần vượt giới hạn tốc độ. Chặn ở đây là chặn rẻ nhất.
// GIẢ ĐỊNH: ngưỡng mặc định 2.000 request/giây cho cả cụm. Chưa có số đo thật.
Object.assign(P, { rateLimit: 2000 });

STAGES.push(function stageIngress(f) {
  f.blocked = Math.max(0, f.rest - P.rateLimit);
  f.rest -= f.blocked;
});
