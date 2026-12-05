// Tải lên database và xe buýt sự kiện. GIẢ ĐỊNH: kích thước pool và hệ số truy vấn.
Object.assign(P, { dbPool: 90 });
STAGES.push((f) => {
  f.dbQ = (f.rest - f.cached) * 2.2 + f.kbQ * 1.8 + f.auto * 1.2;
  f.dbCap = P.dbPool * 12;                       // GIẢ ĐỊNH: mỗi kết nối phục vụ 12 truy vấn mỗi giây
  f.dbOver = Math.max(0, f.dbQ - f.dbCap);
  if (f.dbOver > 0) { f.wait += Math.min(20, f.dbOver / Math.max(1, f.dbCap) * 3); f.failed += f.dbOver * 0.04; }
  f.evts = f.agentTurns * 1.4 + f.auto * 2 + f.conn * 0.5;
});
