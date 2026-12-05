// Tầng mô hình: số dòng log sinh ra. Không ảnh hưởng f.rest, vì log không nằm trên đường đi của request.
// GIẢ ĐỊNH: mỗi request sinh khoảng 8 dòng log. Chưa có số đo thật.
Object.assign(P, { linesPerReq: 8 });

STAGES.push(function stageTelemetry(f) {
  f.logLines = f.inn * P.linesPerReq;
});
