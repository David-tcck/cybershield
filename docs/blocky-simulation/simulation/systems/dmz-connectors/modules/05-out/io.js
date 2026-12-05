INFO.out.io = {
  in: [
    ['Nhu cầu của lớp ứng dụng', 'Thứ service này không tự có'],
  ],
  out: [
    ['Lời gọi HTTP tới service khác', 'integrations (đổi token lấy thông tin đăng nhập), proxy đi ra Squid, cổng đi ra Envoy, hệ thống của khách'],
    ['502 hoặc 503', 'Khi phụ thuộc không trả lời'],
  ],
  examples: [
    { title: 'Gọi một service phụ thuộc', in: 'GET http://botticelli-access.botticelli-access.svc.cluster.local:4081/api/v1/internal/permissions\nAuthorization: Bearer <phantom token>', out: '{ "allowed": true }' },
  ],
};
