INFO.app.io = {
  in: [
    ['Lời gọi chat', 'Từ web component'],
    ['Khóa công khai của bot', 'Nhận diện bot nào'],
  ],
  out: [
    ['Câu trả lời', 'Từ blocky'],
    ['Từ chối', 'Khi vượt giới hạn hoặc sai bot'],
  ],
  examples: [
    { title: 'Một câu hỏi từ trang web công khai', in: 'POST /api/webcomponent/chat\n{ "botKey": "pub_9d2", "message": "Giờ mở cửa thế nào?" }', out: '{ "reply": "Chúng tôi mở cửa 8h tới 17h.", "threadId": "thr_41c" }' },
  ],
};
