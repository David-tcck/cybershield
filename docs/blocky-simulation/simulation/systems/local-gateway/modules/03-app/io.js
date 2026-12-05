INFO.app.io = {
  in: [
    ['Lời gọi tới localhost:9080', 'Từ service đang chạy ở máy'],
  ],
  out: [
    ['Chuyển tới máy', 'Khi cổng đang mở'],
    ['Chuyển lên bản dev', 'Khi không'],
  ],
  examples: [
    { title: 'Một tuyến rơi về bản triển khai', in: 'GET http://localhost:9080/access/api/v1/features\ncổng 4081 ở máy: đóng', out: '{ "routedTo": "deployed-dev", "reason": "local port closed" }' },
  ],
};
