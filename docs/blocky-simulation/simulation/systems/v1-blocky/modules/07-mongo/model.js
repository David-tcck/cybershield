// Tầng mô hình: pool kết nối Mongo dùng chung. Pool cạn thì mọi tenant cùng chờ.
// GIẢ ĐỊNH: 1,6 truy vấn mỗi request, mỗi kết nối chịu khoảng 22 truy vấn/giây. Chưa có số đo thật.
Object.assign(P, { mongoPool: 20 });
const MONGO_QPR = 1.6, MONGO_PER_CONN = 22;

STAGES.push(function stageMongo(f) {
  f.mongoQ = f.db * MONGO_QPR;
  f.mongoCap = f.pods * P.mongoPool * MONGO_PER_CONN;
  f.mongoOver = Math.max(0, f.mongoQ - f.mongoCap);
  if (f.mongoOver > 0) {
    const lost = Math.min(f.rest, f.mongoOver / MONGO_QPR);
    f.failed += lost; f.rest -= lost; f.db = Math.max(0, f.db - lost);
    f.wait += Math.min(6, f.mongoOver / Math.max(1, f.mongoCap) * 2.5);
  }
});
