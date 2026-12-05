// Đầu vào, đầu ra và ví dụ của module "blocky". Mọi dữ liệu ví dụ là dữ liệu giả lập.
INFO.blocky.io = {
  in: [
    ['Request đã gắn tenant', 'Kèm ngữ cảnh người dùng và tên database.'],
    ['Số pod và số worker', 'Quyết định sức xử lý của cả cụm.'],
    ['Bộ nhớ tạm trong pod', 'Trả nhanh những thứ vừa đọc.'],
  ],
  out: [
    ['Truy vấn xuống MongoDB và PostgreSQL', 'Mở đúng database và schema của tenant.'],
    ['Lệnh gọi LLM qua LiteLLM', 'Chỉ với những request cần sinh câu trả lời.'],
    ['Phản hồi cho client', 'Trả thẳng, hoặc mở luồng SSE gửi dần.'],
    ['Dòng log JSON', 'Mỗi dòng mang sẵn tenant, mã người dùng và email.'],
  ],
  examples: [
    { title: 'Hai tenant chạy đồng thời trên cùng một pod',
      in: `Request A: tenant "acme", hỏi về chính sách nghỉ phép
Request B: tenant "beta", liệt kê tài liệu

Cùng một pod, cùng một tiến trình Python, hai worker khác nhau`,
      out: `A → Mongo database "acme",    Postgres schema "acme"
B → Mongo database "beta",    Postgres schema "beta"

Không có hàng rào hạ tầng nào giữa hai request này.
Thứ ngăn A đọc dữ liệu của B là ngữ cảnh trong mã.` },
    { title: 'Một câu hỏi vào knowledge base, bảy bước bên trong pod',
      in: `POST /cortex/completions/v2/user-input
tenant "acme", bot "Sổ tay nhân sự"
câu hỏi: "thế còn lại bao nhiêu ngày?"`,
      out: `1. Lịch sử hội thoại   <- Mongo "acme"
2. Viết lại câu hỏi    -> LiteLLM, lần gọi model thứ 1
   "Nhân viên còn lại bao nhiêu ngày nghỉ phép?"
3. Tìm song song:
   vector   -> nhúng câu hỏi -> LiteLLM, lần 2 -> Postgres "acme"
   từ khóa  -> BM25 -> Postgres "acme"
   v2       -> knowledge-service, khi tenant được bật cờ
4. Gộp kết quả: 38 đoạn
5. Xếp hạng lại bằng FlashRank, ngay trong pod: còn 6 đoạn
6. Dựng prompt từ 6 đoạn đó
7. Sinh câu trả lời     -> LiteLLM, lần 3, trả về theo SSE

Một câu hỏi đi qua LiteLLM ba lần, không phải một.` },
  ],
};
