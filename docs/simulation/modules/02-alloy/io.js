// Đầu vào, đầu ra và ví dụ của module "alloy". Mọi dữ liệu ví dụ là dữ liệu giả lập.
// in / out: [[tên, mô tả]] (mô tả được phép dùng <code>…</code>). examples: [{ title, in, out }] — in/out là chữ thường, hiển thị nguyên văn.
INFO.alloy.io = {
  in: [
    ['stdout của mọi container', 'Alloy đọc qua API của Kubernetes; nhãn sẵn có: <code>env</code>, <code>deploy</code>, <code>namespace</code>, <code>pod</code>, <code>container</code>.'],
    ['Bộ lọc của nhánh bảo mật', 'Danh sách dịch vụ và loại sự kiện được cho sang Kafka.'],
    ['Địa chỉ Kafka của môi trường', 'Mỗi môi trường một cụm riêng.'],
  ],
  out: [
    ['Loki (như cũ)', 'Toàn bộ log, không đổi.'],
    ['Message vào topic <code>blocky-logs-raw</code>', 'Chỉ log đã qua bộ lọc, kèm nhãn nguồn (dịch vụ, namespace, pod).'],
    ['Metric của nhánh bảo mật', 'Số dòng đã gửi, số dòng bị bỏ khi bộ đệm đầy.'],
  ],
  examples: [
    { title: 'Hai dòng log, một dòng được rẽ sang Kafka',
      in: `1) {"levelname": "DEBUG", "name": "blocky.retriever", "message": "retrieved 12 chunks", "tenant": "acme", ...}
2) {"levelname": "WARNING", "name": "blocky.export", "message": "export denied: missing permission kb:export", "tenant": "acme", "status": 403, ...}

Bộ lọc: giữ log có status 401/403/429, log của blocky.auth, blocky.export, toàn bộ Zitadel và Tyk`,
      out: `Loki:  nhận cả hai dòng
Kafka: chỉ nhận dòng 2
  topic = blocky-logs-raw
  nhãn  = { deploy: "blocky", namespace: "blockbrain", container: "blocky" }` },
  ],
};
