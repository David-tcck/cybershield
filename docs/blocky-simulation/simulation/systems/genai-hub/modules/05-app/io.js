INFO.app.io = {
  in: [
    ['Yêu cầu danh mục', 'Theo tenant hoặc công khai'],
    ['Thao tác quản trị', 'Duyệt, cấp, đặt giá'],
  ],
  out: [
    ['Danh sách mô hình dùng được', 'Theo tenant'],
    ['Cấu hình dự phòng', 'Mô hình thay thế'],
  ],
  examples: [
    { title: 'Hỏi mô hình dùng được của một tenant', in: 'GET /api/tenant-models?tenantId=tnt_7a3c', out: '{ "models": [ { "id": "gpt-4o-mini", "status": "ga", "agentic": true }, { "id": "claude-sonnet", "status": "ga", "agentic": true } ] }' },
  ],
};
