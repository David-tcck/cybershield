INFO.app.io = {
  in: [
    ['Thao tác học', 'Xem bài, làm kiểm tra'],
    ['Thao tác soạn', 'Từ người quản trị nội dung'],
  ],
  out: [
    ['Tiến độ và cấp độ', 'Theo từng người'],
    ['Chứng chỉ', 'Khi hoàn thành'],
  ],
  examples: [
    { title: 'Nộp một bài kiểm tra', in: 'POST /api/quiz/qz_18c/submit\n{ "answers": [1, 0, 3] }', out: '{ "passed": true, "score": 0.86, "badgeAwarded": "bdg_intro" }' },
  ],
};
