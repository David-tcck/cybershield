// Đầu vào, đầu ra và ví dụ của module "tenant". Mọi dữ liệu ví dụ là dữ liệu giả lập.
INFO.tenant.io = {
  in: [
    ['Ngữ cảnh người dùng từ Zitadel', 'Mã tổ chức và mã người dùng.'],
    ['Tên miền trong header Host', 'Ví dụ <code>acme.example</code>.'],
    ['Sổ đăng ký tenant', 'Collection <code>tenant</code> trong database <code>master</code>.'],
  ],
  out: [
    ['Tên database Mongo', 'Mọi truy vấn Mongo phía sau mở đúng database này.'],
    ['Tên schema Postgres', 'Đặt vào <code>search_path</code> của giao dịch.'],
    ['Tên tenant cho log', 'Gắn vào mọi dòng log sinh ra trong request này.'],
  ],
  examples: [
    { title: 'Một request được gắn tenant trước khi chạm vào dữ liệu',
      in: `Host:  acme.example
orgId: org_acme_204

Tra sổ đăng ký master.tenant:
  { "domain": "acme.example", "database": "acme", "domain_prefix": "acme" }`,
      out: `Ngữ cảnh request:
  database    = "acme"       → Mongo mở database "acme"
  search_path = "acme, public" → Postgres đọc schema "acme"
  tenant      = "acme"       → mọi dòng log mang nhãn này

Một request của beta.example chạy cùng lúc trên CÙNG pod
sẽ mở database "beta" và schema "beta".` },
  ],
};
