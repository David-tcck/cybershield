// Đầu vào, đầu ra và ví dụ của module "mongo". Mọi dữ liệu ví dụ là dữ liệu giả lập.
INFO.mongo.io = {
  in: [
    ['Tên database của tenant', 'Lấy từ ngữ cảnh request.'],
    ['Truy vấn đọc hoặc ghi', 'Tìm hội thoại, lưu tin nhắn, đọc cấu hình bot.'],
    ['Pool kết nối', 'Dùng chung cho mọi database.'],
  ],
  out: [
    ['Tài liệu trả về', 'Chỉ từ database của tenant đó.'],
    ['Lỗi hết thời gian chờ', 'Khi pool cạn hoặc truy vấn quá chậm.'],
  ],
  examples: [
    { title: 'Cùng một dòng mã, hai tenant, hai database',
      in: `convo = TenantCollection(client, "conversation")
convo.find({ "user_id": "u_7731" })

Ngữ cảnh request A: database = "acme"
Ngữ cảnh request B: database = "beta"`,
      out: `A chạy thành:  client["acme"]["conversation"].find(...)
B chạy thành:  client["beta"]["conversation"].find(...)

Tên collection giống hệt nhau. Chỉ tên database khác.` },
  ],
};
