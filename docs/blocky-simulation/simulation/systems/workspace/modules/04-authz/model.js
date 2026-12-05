// Bị từ chối quyền, và trường hợp không với tới được OpenFGA. GIẢ ĐỊNH toàn bộ.
Object.assign(P, { fgaUp: true, denyRate: 3 });
STAGES.push((f) => {
  f.denied = f.rest * (P.denyRate / 100);
  f.rest = Math.max(0, f.rest - f.denied);
  if (!P.fgaUp) { f.failed += f.rest; f.wait += 10; f.rest = 0; }   // chặn mặc định: thả gói tin, thành timeout 10 giây
});
