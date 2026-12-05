INFO.app.io = {
  in: [
    ['Lượt agent vừa kết thúc', 'Để rút ra điều đáng nhớ'],
    ['Truy vấn trí nhớ', 'Trước một lượt agent mới'],
  ],
  out: [
    ['Mẩu trí nhớ liên quan', 'Vài mẩu hợp nhất, không phải toàn bộ'],
    ['Xác nhận đã ghi hoặc đã xóa', 'Cho giao diện người dùng'],
  ],
  examples: [
    { title: 'Lấy trí nhớ liên quan trước một lượt agent', in: 'POST /v1/memory/search\n{ "userId": "usr_19b4", "query": "cách trình bày báo cáo" }', out: '{ "memories": [ { "text": "Người dùng thích báo cáo có phần tóm tắt ở đầu.", "score": 0.78, "source": "thr_2c90" } ] }' },
  ],
};
