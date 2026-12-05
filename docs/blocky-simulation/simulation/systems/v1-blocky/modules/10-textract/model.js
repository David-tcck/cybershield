// Tầng mô hình: luồng nạp tài liệu, chạy song song chứ không nằm trên đường đi của request.
// GIẢ ĐỊNH: mặc định 6 tài liệu mỗi phút trên cả cụm. Chưa có số đo thật.
Object.assign(P, { uploads: 6 });

STAGES.push(function stageTextract(f) {
  f.ingest = P.uploads / 60;
});
