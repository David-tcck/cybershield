// Tầng mô hình: pool Postgres, với truy vấn vector nặng hơn truy vấn thường nhiều lần.
// GIẢ ĐỊNH: truy vấn vector nặng gấp 5 lần; mỗi kết nối chịu khoảng 30 truy vấn thường/giây. Chưa có số đo thật.
Object.assign(P, { pgPool: 12, vectorShare: 20 });
const PG_PER_CONN = 30, VECTOR_COST = 5;

STAGES.push(function stagePostgres(f) {
  const vec = f.db * P.vectorShare / 100;
  f.pgQ = (f.db - vec) + vec * VECTOR_COST;
  f.pgCap = f.pods * P.pgPool * PG_PER_CONN;
  f.pgOver = Math.max(0, f.pgQ - f.pgCap);
  if (f.pgOver > 0) {
    const lost = Math.min(f.rest, f.pgOver / Math.max(1, VECTOR_COST));
    f.failed += lost; f.rest -= lost; f.db = Math.max(0, f.db - lost);
    f.wait += Math.min(6, f.pgOver / Math.max(1, f.pgCap) * 2.5);
  }
});
