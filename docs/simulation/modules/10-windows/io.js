// Đầu vào, đầu ra và ví dụ của module "windows". Mọi dữ liệu ví dụ là dữ liệu giả lập.
// in / out: [[tên, mô tả]] (mô tả được phép dùng <code>…</code>). examples: [{ title, in, out }] — in/out là chữ thường, hiển thị nguyên văn.
INFO.windows.io = {
  in: [
    ['Lệnh tăng bộ đếm từ detection-worker', 'Thêm một event vào cửa sổ của khóa (rule, tenant, đối tượng).'],
    ['Lệnh chống trùng từ normalizer', 'Đặt khóa <code>event_id</code> nếu chưa có.'],
    ['Khóa cooldown', 'Đặt khi một alert vừa được tạo.'],
  ],
  out: [
    ['Số đếm hiện tại trong cửa sổ', 'Trả ngay trong cùng lệnh.'],
    ['Đã thấy / chưa thấy', 'Cho bước chống trùng.'],
    ['Tự hết hạn', 'Mọi khóa có TTL.'],
  ],
  examples: [
    { title: 'Lần đăng nhập sai thứ 10 của một IP trên tenant acme (tên khóa là ví dụ)',
      in: `ZADD   cs:win:brute-force:acme:203.0.113.45  1796458502  "zitadel-1f0a9c"
ZREMRANGEBYSCORE cs:win:brute-force:acme:203.0.113.45  -inf  1796458202     ← bỏ phần cũ hơn 5 phút
ZCARD  cs:win:brute-force:acme:203.0.113.45
EXPIRE cs:win:brute-force:acme:203.0.113.45  300`,
      out: `(integer) 10        ← bằng ngưỡng → detection-worker tạo alert cho tenant acme
(bộ đếm của cùng IP trên tenant beta là một khóa khác, không bị cộng vào)` },
    { title: 'Đếm số tenant khác nhau cho rule xuyên tenant',
      in: `SADD   cs:x:login-fail:203.0.113.45  "delta"
SCARD  cs:x:login-fail:203.0.113.45
EXPIRE cs:x:login-fail:203.0.113.45  600`,
      out: `(integer) 5         ← bằng ngưỡng → alert "Dò mật khẩu trên nhiều tenant"` },
  ],
};
