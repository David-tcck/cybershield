INFO.app.io = {
  in: [
    ['Sự kiện dùng token', 'Từ mastra-operators qua NATS'],
    ['Thiết lập hạn mức', 'Từ quản trị và nhân viên'],
  ],
  out: [
    ['Số liệu mức dùng', 'Theo tenant, người dùng, bot'],
    ['Quyết định hạn mức', 'Còn hạn mức hay đã vượt'],
    ['Cảnh báo', 'Qua notification-hub'],
  ],
  examples: [
    { title: 'Một sự kiện dùng token được ghi nhận', in: 'SUBJECT ai.blockbrain.analytics.token-usage.v1\n{ "tenantId": "tnt_7a3c", "userId": "usr_19b4", "model": "gpt-4o-mini", "promptTokens": 1420, "completionTokens": 410 }', out: '{ "stored": true, "cbUsed": 0.18, "cbRemaining": 41.2 }' },
  ],
};
