INFO.app.io = {
  in: [
    ['Yêu cầu gửi', 'Qua gRPC'],
    ['Sự kiện danh tính', 'Qua webhook Zitadel'],
  ],
  out: [
    ['Email', 'Qua Mailjet hoặc SMTP'],
    ['Thông báo lưu trữ', 'Cho Knowledge Bot'],
  ],
  examples: [
    { title: 'Gửi cảnh báo hạn mức', in: 'gRPC SendNotification\n{ "tenantId": "tnt_7a3c", "template": "cb-warning", "userId": "usr_19b4" }', out: '{ "sent": true, "provider": "mailjet", "to": "nguoi.a@vidu.example" }' },
  ],
};
