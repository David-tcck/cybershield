// Đầu vào, đầu ra và ví dụ của module "client". Mọi dữ liệu ví dụ là dữ liệu giả lập.
INFO.client.io = {
  in: [
    ['Thao tác của người dùng', 'Gõ câu hỏi, tải tài liệu, mở lại hội thoại cũ.'],
    ['Bearer token của Zitadel', 'Lấy khi đăng nhập, mang theo trong mọi request.'],
  ],
  out: [
    ['Request HTTP tới cụm', 'Đi qua tên miền riêng của từng tenant, ví dụ <code>acme.example</code>.'],
    ['Kết nối SSE giữ lâu', 'Nhận từng mảnh câu trả lời trong lúc bot đang viết.'],
  ],
  examples: [
    { title: 'Một câu hỏi chat bình thường',
      in: `POST /cortex/message
Host: acme.example
Authorization: Bearer <token Zitadel>
{ "convoId": "c_8f21", "text": "Chính sách nghỉ phép năm nay thế nào?" }`,
      out: `200 OK, rồi mở luồng SSE
event: message_chunk  data: {"text": "Theo tài liệu "}
event: citation       data: {"doc_id": "d_44", "chunk_id": "k_9"}
event: message_end    data: {"usage": {"tokens": 820}}` },
  ],
};
