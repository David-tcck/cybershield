INFO.app.io = {
  in: [
    ['Lời gọi công cụ MCP', 'Từ mastra với token đầu nối'],
    ['Thông tin đăng nhập', 'Đổi từ integrations, cho một lời gọi'],
  ],
  out: [
    ['Kết quả từ hệ thống khách', 'Qua proxy đi ra'],
    ['Lỗi kèm lý do', 'Khi bị từ chối'],
  ],
  examples: [
    { title: 'Một lần đổi token bị từ chối', in: 'POST /api/v1/internal/connector-tokens/workload-exchange\ntoken phát cho đầu nối khác', out: '{ "error": "wrong_audience", "error_description": "token issued for another connector" }' },
  ],
};
