// Bị từ chối quyền, và độ trễ khi OpenFGA không với tới được. GIẢ ĐỊNH toàn bộ.
Object.assign(P, { fgaUp: true, denyRate: 3 });
STAGES.push((f) => {
  f.denied = f.rest * (P.denyRate / 100);
  f.rest = Math.max(0, f.rest - f.denied);
  if (!P.fgaUp) { f.failed += f.rest; f.wait += 10; f.rest = 0; }   // chặn mặc định: gói tin bị thả, hiện ra thành timeout 10 giây
});
