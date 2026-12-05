INFO.app.io = {
  in: [
    ['Yêu cầu tạo hoặc lấy khóa', 'Kèm chủ thể và bên xin'],
    ['Yêu cầu lên lịch hủy', 'Từ quy trình xóa dữ liệu'],
  ],
  out: [
    ['Khóa dữ liệu', 'Chỉ giao cho bên được phép'],
    ['Sự kiện vòng đời khóa', 'Tạo, lên lịch hủy, hủy lịch, hủy, khôi phục'],
  ],
  examples: [
    { title: 'Lên lịch hủy khóa của một chủ thể', in: 'POST /data-keys/subjects/sub_8821/destruction\n{ "effectiveAt": "2026-12-19T00:00:00Z" }', out: '{ "state": "destruction_scheduled", "cancellableUntil": "2026-12-19T00:00:00Z" }\nSUBJECT ai.blockbrain.data-keys.data-key-destruction-scheduled.v1' },
  ],
};
