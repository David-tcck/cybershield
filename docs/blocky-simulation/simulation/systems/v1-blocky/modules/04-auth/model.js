// Tầng mô hình: loại token hỏng, và đếm số lượt thật sự phải gọi sang Zitadel.
// GIẢ ĐỊNH: 2% request mang token hỏng; nhớ tạm 85%. Chưa có số đo thật.
Object.assign(P, { authCache: 85 });

STAGES.push(function stageAuth(f) {
  f.unauth = f.rest * RATE.unauth;
  f.rest -= f.unauth;
  f.introspect = f.rest * (1 - P.authCache / 100);
});
