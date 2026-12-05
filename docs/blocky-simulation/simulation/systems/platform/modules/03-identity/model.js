// Token hỏng hoặc hết hạn. GIẢ ĐỊNH: 2% lưu lượng.
Object.assign(P, { authFail: 2 });
STAGES.push((f) => {
  f.unauth = f.rest * (P.authFail / 100);
  f.rest = Math.max(0, f.rest - f.unauth);
});
