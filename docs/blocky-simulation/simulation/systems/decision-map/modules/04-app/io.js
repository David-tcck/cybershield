INFO.app.io = {
  in: [
    ['Nội dung epic', 'Văn xuôi'],
    ['Quyết định tại nút', 'Từ người trong nhóm'],
  ],
  out: [
    ['Bản đồ quyết định', 'Các nút và trạng thái'],
    ['Lý do đã chốt', 'Ghi tại nút'],
  ],
  examples: [
    { title: 'Tạo bản đồ từ một epic', in: 'POST /api/boards\n{ "epic": "PDEV-14899", "text": "..." }', out: '{ "boardId": "brd_2c9", "nodes": 7, "open": 7 }' },
  ],
};
