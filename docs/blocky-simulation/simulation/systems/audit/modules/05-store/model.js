// Tải lên database của service. GIẢ ĐỊNH: kích thước pool và số truy vấn mỗi đơn vị việc.
Object.assign(P, { dbPool: 20, qPerWork: 1.8 });
STAGES.push((f) => {
  f.dbQ = f.work * P.qPerWork;
  f.dbCap = P.dbPool * 12;                      // GIẢ ĐỊNH: mỗi kết nối phục vụ 12 truy vấn mỗi giây
  f.dbOver = Math.max(0, f.dbQ - f.dbCap);
  if (f.dbOver > 0) { f.wait += Math.min(20, f.dbOver / Math.max(1, f.dbCap) * 3); f.failed += f.dbOver * 0.04; f.rest = Math.max(0, f.rest - f.dbOver * 0.04); }
});
