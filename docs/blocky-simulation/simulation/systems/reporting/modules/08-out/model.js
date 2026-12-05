// Lời gọi sang service khác. GIẢ ĐỊNH: 1.8 lời gọi mỗi đơn vị việc.
Object.assign(P, { depsUp: true });
STAGES.push((f) => {
  f.calls = f.work * 1.8;
  if (!P.depsUp) { f.outFail = f.calls; f.failed += f.work; f.rest = 0; f.wait += 3; }
});
