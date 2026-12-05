// Nội dung giải thích khi bấm vào module "logs": tên ngắn (SHORT) và bảng chi tiết (INFO).
SHORT.logs = 'Nguồn log';
INFO.logs = {
  title: 'Nguồn log của Blocky', tag: 'Có sẵn · không cần sửa phía tenant',
  role: 'Mọi thứ CyberShield cần đã được các dịch vụ của Blocky ghi ra. Container ghi JSON ra stdout; <code>logging_conf.py</code> của blocky tự gắn <code>tenant</code>, <code>user_id</code> và <code>user_email</code> vào từng dòng. Tenant không phải cài hay gửi gì. Bốn nguồn đáng lấy: blocky (API), Zitadel (đăng nhập), Tyk (gateway) và network policy (Cilium / Calico).',
  how: [
    'blocky (FastAPI): mỗi request, lỗi quyền, thao tác export, truy vấn bot đều thành một dòng JSON có sẵn <code>tenant</code> và <code>user_id</code>.',
    'Zitadel: sự kiện đăng nhập thành công và thất bại. Log đăng nhập không nằm ở blocky mà nằm ở đây.',
    'Tyk: access log của gateway, có IP client, đường dẫn, mã trả về (401, 403, 429).',
    'Cilium (AWS, Hetzner) và Calico (STACKIT): kết nối mạng bị chặn, dùng cho phát hiện port scan. Chỉ có khi bật ghi log luồng mạng.',
    'Tất cả đều đi ra stdout của container, nên một cơ chế thu duy nhất (Alloy) lấy được hết.',
  ],
  use: [
    'Một IP thử mật khẩu liên tục trên trang đăng nhập của một tenant.',
    'Một tài khoản gọi export tài liệu hàng loạt trong vài phút.',
    'Một IP quét hàng trăm đường dẫn API và nhận toàn 404 / 403.',
    'Request mang token của tenant A nhưng chạm vào dữ liệu của tenant B.',
  ],
  issues: [
    ['Log của blocky có thể thiếu IP client', 'Ba trường tự gắn là tenant, user_id, user_email; IP không nằm trong đó.', 'Lấy IP từ access log của Tyk và ghép theo mã request, hoặc bổ sung IP vào log của blocky. Đây là việc cần xác nhận trước khi viết rule theo IP.'],
    ['<code>user_email</code> nằm trong mọi dòng log', 'Formatter gắn email vào từng record; đó là dữ liệu cá nhân.', 'CyberShield bỏ email ngay ở bước chuẩn hóa và chỉ giữ <code>user_id</code>. Việc gỡ email khỏi log gốc là quyết định của đội Blocky.'],
    ['Định dạng log mỗi dịch vụ một kiểu', 'blocky là Python, các dịch vụ v2 là TypeScript, Zitadel và Tyk có định dạng riêng.', 'Mỗi nguồn một bộ ánh xạ riêng ở bước chuẩn hóa; nguồn chưa có ánh xạ thì không đưa vào Kafka.'],
    ['Thiếu sự kiện đăng nhập', 'Chỉ lấy log của blocky thì không thấy đăng nhập.', 'Bắt buộc lấy log của Zitadel; nếu log container không đủ chi tiết thì dùng API sự kiện của Zitadel.'],
    ['Access log của Tyk bùng nổ khi bị DDoS', 'Một cuộc tấn công tầng ứng dụng sinh hàng trăm nghìn tới hàng triệu dòng mỗi giây, đúng lúc cần nhìn nhất.', 'Giới hạn tốc độ theo tenant ngay tại Alloy; khi vượt ngưỡng thì chuyển sang ghi số đếm theo IP và theo đường dẫn thay vì từng dòng. Xem mục “Tấn công DDoS 60 GB/s” trong phần giới thiệu.'],
    ['Tenant không đồng nhất giữa các nguồn', 'blocky ghi tên tenant, Zitadel ghi org id, Tyk có thể chỉ có domain.', 'Bảng tra domain_prefix ↔ org id ↔ tên tenant, nạp từ sổ đăng ký tenant của Blocky.'],
  ],
  stack: 'JSON trên stdout của container (json_log_formatter); Zitadel; Tyk; Cilium / Calico',
  live: (r) => `Đang sinh ${fmt(r.inn)} dòng log/giây từ ${nf.format(P.sources)} tenant đang hoạt động (trung bình ${fmt(r.inn / P.sources)}/giây mỗi tenant).${P.hot ? ` Một tenant chiếm ${P.hot}% lưu lượng.` : ''}`,
};
