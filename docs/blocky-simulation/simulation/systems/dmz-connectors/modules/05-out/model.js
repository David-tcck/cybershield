// Lời gọi sang service khác. GIẢ ĐỊNH: 2.2 lời gọi mỗi đơn vị việc.
Object.assign(P, { depsUp: true });
STAGES.push((f) => {
  f.calls = f.work * 2.2;
  if (!P.depsUp) { f.outFail = f.calls; f.failed += f.work; f.rest = 0; f.wait += 3; }
});
