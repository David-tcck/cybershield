INFO.app.io = {
  in: [
    ['Yêu cầu xem bảng', 'Từ trình duyệt'],
    ['Dữ liệu epic', 'Từ Jira Cloud REST'],
  ],
  out: [
    ['Lộ trình, dòng thời gian, đội, thẻ', 'Bốn cách nhìn cùng một dữ liệu'],
  ],
  examples: [
    { title: 'Lấy danh sách Initiative', in: 'GET /api/initiatives', out: '{ "initiatives": [ { "key": "PDEV-14899", "status": "Building", "lead": "Người A", "due": "2026-12-20", "state": "due-soon" } ] }' },
  ],
};
