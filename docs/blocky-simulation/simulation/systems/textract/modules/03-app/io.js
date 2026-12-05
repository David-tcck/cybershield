INFO.app.io = {
  in: [
    ['Tệp tài liệu', 'PDF, Word, CSV, email và nhiều loại khác'],
    ['Yêu cầu nạp', 'Từ blocky'],
  ],
  out: [
    ['Văn bản đã rút', 'Vào documents-text-data'],
    ['Vector nhúng', 'Cho tìm kiếm ngữ nghĩa'],
  ],
  examples: [
    { title: 'Nạp một PDF', in: 'POST /extract\n{ "fileKey": "s3://kb/doc_8c1.pdf", "tenant": "tnt_7a3c" }', out: '{ "jobId": "job_2f8", "status": "queued", "pages": 48 }' },
  ],
};
