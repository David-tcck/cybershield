INFO.ingest.io = {
  in: [
    ['Tệp vừa tải lên', 'Qua media service'],
    ['Sự kiện file-uploaded', 'Kích hoạt đường ống'],
  ],
  out: [
    ['Đoạn chữ kèm vector', 'Ghi vào pgvector'],
    ['Tóm tắt tài liệu và thư mục', 'Kèm vector riêng'],
    ['Số đo từng chặng', 'Thời lượng và số lỗi mỗi chặng'],
  ],
  examples: [
    { title: 'Một tệp đi hết đường ống', in: '{ "docId": "doc_77e2", "kbId": "kb_55a1", "file": "so-tay-nhan-su.pdf", "bytes": 2410000 }', out: '{ "stages": 11, "chunks": 184, "images": 12, "duplicatesRemoved": 6, "state": "indexed" }' },
  ],
};
