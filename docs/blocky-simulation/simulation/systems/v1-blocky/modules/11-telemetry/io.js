// Đầu vào, đầu ra và ví dụ của module "telemetry". Mọi dữ liệu ví dụ là dữ liệu giả lập.
INFO.telemetry.io = {
  in: [
    ['stdout của mọi container', 'Kubernetes ghi thành file trên ổ đĩa của máy chủ.'],
    ['Siêu dữ liệu từ Kubernetes', 'Pod nào, deployment nào, môi trường nào.'],
  ],
  out: [
    ['Luồng log vào Loki', 'Phần nhãn được đánh chỉ mục, phần nội dung được nén.'],
    ['Traces đi sang Tempo', 'Cùng một agent, nên không cần dựng đường riêng.'],
  ],
  examples: [
    { title: 'Một dòng log được gắn nhãn trên đường đi',
      in: `blocky in ra stdout:
{"message":"KB search done","tenant":"acme",
 "user_id":"u_7731","user_email":"lan@acme.example",
 "level":"INFO"}`,
      out: `Sau khi Alloy gắn nhãn:

  nhãn (được đánh chỉ mục):
    env=prod, deploy=botticelli-blocky-blocky,
    pod=blocky-7d9f-x7k2, container=blocky

  nội dung (nén, không đánh chỉ mục):
    {"message":"KB search done","tenant":"acme", ...}

Lọc theo tenant phải viết: | json | tenant="acme"` },
  ],
};
