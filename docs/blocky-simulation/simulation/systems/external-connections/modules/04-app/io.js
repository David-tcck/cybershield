INFO.app.io = {
  in: [
    ['Kết quả cấp quyền OAuth', 'Sau khi người dùng đồng ý'],
    ['Yêu cầu kiểm kết nối', 'Trước khi gọi ra hệ thống bên ngoài'],
  ],
  out: [
    ['Trạng thái kết nối', 'Dùng được hay cần cấp quyền lại'],
    ['Sự kiện vòng đời kết nối', 'Cho integrations, audit và disclosure'],
  ],
  examples: [
    { title: 'Kiểm một kết nối trước khi gọi ra ngoài', in: 'GET /connections/con_7d31/state\nX-Tenant: tnt_7a3c', out: '{ "state": "needs_reauth", "since": "2026-12-04T22:10:00Z", "reason": "refresh_token_rejected" }' },
  ],
};
