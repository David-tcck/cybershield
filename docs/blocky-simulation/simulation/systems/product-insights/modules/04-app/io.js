INFO.app.io = {
  in: [
    ['Sự kiện nền tảng', 'Từ NATS, chỉ v2'],
    ['Tín hiệu giao diện', 'Từ trình duyệt phiên bản 2'],
  ],
  out: [
    ['Sự kiện theo bí danh', 'Tới OpenPanel và Mixpanel'],
    ['Thư chết', 'Khi lược đồ không khớp'],
  ],
  examples: [
    { title: 'Một sự kiện v1 bị bỏ', in: 'SUBJECT ai.blockbrain.knowledge.file-uploaded.v1\n{ "platform": "v1", "orgId": "org_4f1", "userId": "usr_19b4" }', out: '{ "acked": true, "recorded": false, "reason": "not-v2" }' },
  ],
};
