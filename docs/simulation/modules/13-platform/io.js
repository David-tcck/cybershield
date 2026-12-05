// Đầu vào, đầu ra và ví dụ của module "platform". Mọi dữ liệu ví dụ là dữ liệu giả lập.
// in / out: [[tên, mô tả]] (mô tả được phép dùng <code>…</code>). examples: [{ title, in, out }] — in/out là chữ thường, hiển thị nguyên văn.
INFO.platform.io = {
  in: [
    ['Metric của mọi thành phần', 'Thông lượng, độ trễ, lỗi, lag của Kafka, số message vào dead-letter, số log Alloy bỏ.'],
    ['Helm chart và image', 'Từ repo; mỗi thay đổi đi qua pull request.'],
    ['Chính sách co giãn', 'Ngưỡng lag và giới hạn số bản cho từng nhóm worker.'],
  ],
  out: [
    ['Dashboard và cảnh báo vận hành', 'Trên Grafana sẵn có.'],
    ['Quyết định co giãn', 'Tăng hoặc giảm số bản worker.'],
    ['Bản triển khai', 'ArgoCD đồng bộ từng môi trường riêng.'],
  ],
  examples: [
    { title: 'Co giãn khi lag tăng (ngưỡng là giả định thiết kế)',
      in: `Metric: lag của nhóm normalizer = 180.000 message, tăng liên tục 3 phút
Chính sách: mục tiêu 5.000 message tồn mỗi bản; tối đa 12 bản (bằng số partition)`,
      out: `Deployment normalizer: 3 → 6 → 12 bản
Cảnh báo tới kênh vận hành nếu sau 10 phút lag vẫn chưa giảm` },
    { title: 'Một lần triển khai',
      in: `Merge pull request đổi phiên bản image trong Helm values của staging`,
      out: `ArgoCD đồng bộ staging: rolling update, chỉ chuyển sang pod mới khi qua readiness probe
Prod và stackit không đổi cho tới khi có pull request riêng cho từng môi trường` },
  ],
};
