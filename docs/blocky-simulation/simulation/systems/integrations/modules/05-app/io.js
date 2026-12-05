INFO.app.io = {
  in: [
    ['Yêu cầu nối tài khoản', 'Người dùng đồng ý cho truy cập'],
    ['Webhook của Nango', 'Trạng thái kết nối đổi'],
    ['Yêu cầu SCIM', 'Người dùng và nhóm từ hệ thống khách hàng'],
  ],
  out: [
    ['Danh mục công cụ', 'Agent biết mình được dùng gì'],
    ['Lời gọi ra hệ thống bên ngoài', 'Kèm token còn hạn'],
    ['Sự kiện danh mục connector', 'Cho bối cảnh khác và cho sổ kiểm toán'],
  ],
  examples: [
    { title: 'Liệt kê công cụ đang bật của một tenant', in: 'GET /api/v1/tools\nAuthorization: Bearer <phantom token>', out: '{ "tools": [ { "id": "sharepoint_search", "state": "enabled" }, { "id": "jira_issue_read", "state": "disabled" } ] }' },
  ],
};
