INFO.integrations.io = {
  in: [
    ['Yêu cầu nối tài khoản', 'Người dùng đồng ý cho truy cập'],
    ['Webhook của Nango', 'Báo trạng thái kết nối đổi'],
  ],
  out: [
    ['Lời gọi tới hệ thống bên ngoài', 'Kèm token còn hạn'],
    ['Danh mục công cụ', 'Agent biết mình được dùng công cụ nào'],
  ],
  examples: [
    { title: 'Liệt kê công cụ đang bật của một tenant', in: 'GET /api/v1/tools\nAuthorization: Bearer <phantom token>', out: '{ "tools": [ { "id": "sharepoint_search", "state": "enabled" }, { "id": "jira_issue_read", "state": "disabled" } ] }' },
  ],
};
