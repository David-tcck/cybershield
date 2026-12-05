// Tầng mô hình: Alloy lọc log, chỉ phần liên quan bảo mật đi tiếp sang Kafka. Phần còn lại vẫn vào Loki như cũ (không phải mất mát).
Object.assign(P, { keep: 30 });

STAGES.push(function stageAlloy(f) {
  f.kept = f.inn * P.keep / 100;
  f.skip = f.inn - f.kept;
  f.rest = f.kept;
  f.hotShare = P.hot / 100;        // phần lưu lượng thuộc một tenant ồn ào (module bus cần biết)
});
