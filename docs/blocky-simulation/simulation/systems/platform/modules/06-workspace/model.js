// Một phần yêu cầu trả được từ bộ nhớ tạm, không xuống database. GIẢ ĐỊNH: 22%.
STAGES.push((f) => { f.cached = f.rest * 0.22; });
