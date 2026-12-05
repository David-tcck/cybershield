// Chia lưu lượng: một phần vẫn do phiên bản 1 phục vụ. GIẢ ĐỊNH về tỉ lệ.
Object.assign(P, { v1Share: 35 });
STAGES.push((f) => {
  f.hotShare = (P.hot || 0) / 100;
  f.v1 = f.inn * (P.v1Share / 100);
  f.rest = f.inn - f.v1;            // phần còn lại đi vào nền tảng phiên bản 2
});
