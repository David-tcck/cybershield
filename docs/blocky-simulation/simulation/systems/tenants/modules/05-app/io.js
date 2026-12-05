INFO.app.io = {
  in: [
    ['Yêu cầu đọc thiết lập', 'Từ agent và từ mặt tiền'],
    ['Thay đổi thiết lập', 'Từ quản trị tổ chức hoặc nhân viên'],
  ],
  out: [
    ['Thiết lập guardrail và mô hình', 'Agent đọc trước khi trả lời'],
    ['Bản ghi tenant', 'Dùng chung cho cả sản phẩm'],
  ],
  examples: [
    { title: 'Đọc thiết lập guardrail của một tổ chức', in: 'GET /api/v1/guardrail-settings\nX-Tenant: tnt_7a3c', out: '{ "blockedTopics": ["thông tin cá nhân"], "maxAnswerTokens": 1200, "requireCitations": true }' },
  ],
};
