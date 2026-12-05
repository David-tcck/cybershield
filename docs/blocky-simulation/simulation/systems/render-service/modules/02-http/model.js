// Dữ liệu gửi lên không hợp lệ bị chặn ngay ở biên service. GIẢ ĐỊNH: 1,5%.
Object.assign(P, { badRate: 1.5 });
STAGES.push((f) => {
  f.badReq = f.rest * (P.badRate / 100);
  f.rest = Math.max(0, f.rest - f.badReq);
  f.blocked += f.badReq;
});
