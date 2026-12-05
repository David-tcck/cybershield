INFO.app.io = {
  in: [
    ['Yêu cầu cấp phiên', 'Kèm người dùng và tài nguyên'],
    ['Yêu cầu nội dung', 'Kèm cookie phiên'],
  ],
  out: [
    ['Cookie phiên', 'Ngắn hạn, gắn với một tài nguyên'],
    ['Dòng nội dung', 'Ảnh, tệp, trang tài liệu'],
    ['Sự kiện object-stored', 'Khi một đối tượng đã lưu'],
  ],
  examples: [
    { title: 'Cấp phiên rồi lấy nội dung', in: 'POST /api/v1/internal/session\n{ "userId": "usr_19b4", "objectId": "obj_90ad" }', out: 'Set-Cookie: ms_session=<mã giả lập>; HttpOnly; Secure\n{ "expiresIn": 600 }' },
  ],
};
