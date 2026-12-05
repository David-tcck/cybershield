// Chặng nạp tài liệu chạy nền, không nằm trên đường trả lời người dùng. GIẢ ĐỊNH toàn bộ.
Object.assign(P, { uploads: 3 });
STAGES.push((f) => { f.ingest = P.uploads * 11; });   // mỗi tệp đi qua 11 chặng
