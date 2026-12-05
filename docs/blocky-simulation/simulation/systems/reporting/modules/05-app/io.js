INFO.app.io = {
  in: [
    ['Yêu cầu báo cáo', 'Theo khoảng thời gian và phạm vi'],
    ['Dữ liệu mức dùng', 'Từ analytics-service và dữ liệu của chính nó'],
  ],
  out: [
    ['Báo cáo đã tổng hợp', 'Kèm tên thật, không chỉ mã'],
    ['Tệp xuất', 'Để tải về'],
  ],
  examples: [
    { title: 'Lấy mức dùng theo bot trong một tháng', in: 'GET /api/v1/usage?from=2026-11-01&to=2026-11-30&groupBy=bot', out: '{ "rows": [ { "botId": "bot_51aa", "botName": "Trợ lý nhân sự", "turns": 4210, "tokens": 7320000 } ] }' },
  ],
};
