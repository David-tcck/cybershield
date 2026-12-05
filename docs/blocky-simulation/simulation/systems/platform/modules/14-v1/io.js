INFO.v1.io = {
  in: [
    ['Request của khách hàng phiên bản 1', 'Từ v1-frontend và từ widget'],
    ['Lời gọi từ service phiên bản 2', 'Tra tên người dùng, tên bot, chữ của tài liệu'],
  ],
  out: [
    ['Câu trả lời của bot phiên bản 1', 'Kèm nguồn trích dẫn'],
    ['Dữ liệu tra cứu', 'Cho analytics, reporting và agent'],
  ],
  examples: [
    { title: 'Phiên bản 2 tra tên người dùng từ blocky', in: 'GET /api/v1/users/usr_19b4\nX-Tenant: tnt_7a3c', out: '{ "id": "usr_19b4", "displayName": "Người dùng giả lập", "groups": ["nhan-su"] }' },
  ],
};
