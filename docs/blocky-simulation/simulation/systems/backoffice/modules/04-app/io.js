INFO.app.io = {
  in: [
    ['Yêu cầu từ nhân viên', 'Qua trình duyệt'],
    ['Phiên', 'Từ Redis'],
  ],
  out: [
    ['Trang quản trị', 'Sau khi qua cổng nhân viên'],
    ['Từ chối', 'Khi thiếu vai trò backoffice:*'],
  ],
  examples: [
    { title: 'Một phiên bị từ chối vì thiếu vai trò', in: 'GET /tenants\ncookie __Host-backoffice_session=…', out: '{ "allowed": false, "reason": "no backoffice:* role in Back-office project" }' },
  ],
};
