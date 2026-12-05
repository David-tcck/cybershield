// Đầu vào, đầu ra và ví dụ của module "logs". Mọi dữ liệu ví dụ là dữ liệu giả lập.
// in / out: [[tên, mô tả]] (mô tả được phép dùng <code>…</code>). examples: [{ title, in, out }] — in/out là chữ thường, hiển thị nguyên văn.
INFO.logs.io = {
  in: [
    ['Hoạt động của người dùng và hệ thống', 'Đăng nhập, gọi API, hỏi bot, tải tài liệu, export, thay đổi quyền — trên khoảng 800 tenant (ước lượng gián tiếp, chưa phải số chính thức).'],
    ['Ngữ cảnh của request', 'Tenant, người dùng, mã request; với Tyk và Zitadel có thêm IP client.'],
  ],
  out: [
    ['Dòng log JSON trên stdout', 'Mỗi dòng một sự kiện; blocky luôn có <code>tenant</code>, <code>user_id</code>, <code>user_email</code>.'],
    ['Access log của Tyk', 'IP, phương thức, đường dẫn, mã trả về, thời gian xử lý.'],
    ['Sự kiện của Zitadel', 'Loại sự kiện (đăng nhập thành công / thất bại), org, người dùng, IP.'],
    ['Log luồng mạng', 'Nguồn, đích, cổng, quyết định cho qua hay chặn — nếu được bật.'],
  ],
  examples: [
    { title: 'Một dòng log của blocky khi export bị từ chối (minh họa; tên trường thật cần đối chiếu với log đang chạy)',
      in: `Người dùng u-4821 của tenant "acme" gọi export một knowledge base mà họ không có quyền`,
      out: `{"time": "2026-12-05T08:15:02.114Z", "levelname": "WARNING",
 "name": "blocky.export", "message": "export denied: missing permission kb:export",
 "tenant": "acme", "user_id": "u-4821", "user_email": "anna.schmidt@acme.example",
 "request_id": "b7f3c0de", "path": "/api/v1/kb/kb-77/export", "status": 403}` },
    { title: 'Một lần đăng nhập sai ở Zitadel (minh họa)',
      in: `Ai đó nhập sai mật khẩu của anna.schmidt từ IP 203.0.113.45`,
      out: `{"time": "2026-12-05T08:15:02Z", "event": "user.password.check.failed",
 "org_id": "org-acme-281", "user_id": "u-4821", "remote_ip": "203.0.113.45"}` },
  ],
};
