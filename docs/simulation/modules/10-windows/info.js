// Nội dung giải thích khi bấm vào module "windows": tên ngắn (SHORT) và bảng chi tiết (INFO).
SHORT.windows = 'Redis';
INFO.windows = {
  title: 'Redis — bộ đếm theo cửa sổ thời gian', tag: 'Có sẵn ở Blocky · dùng riêng một không gian khóa',
  role: 'Giữ trạng thái ngắn hạn mà mọi bản worker cùng cần: bộ đếm cửa sổ trượt cho từng (rule, tenant, đối tượng), khóa chống xử lý trùng, và khóa cooldown để một alert không bị tạo lại liên tục. Mọi khóa đều có thời hạn nên bộ nhớ không tăng mãi.',
  how: [
    'Cửa sổ trượt bằng tập có thứ tự: thêm <code>event_id</code> với điểm số là thời gian, xóa phần cũ hơn cửa sổ, đếm phần còn lại.',
    'Các bước đó chạy trong một script Lua để không bị xen giữa bởi worker khác.',
    'Đếm giá trị khác nhau (số tenant, số cổng) bằng một tập cho mỗi khóa.',
    'Tên khóa luôn có tenant: <code>cs:win:&lt;rule&gt;:&lt;tenant&gt;:&lt;đối tượng&gt;</code>. Rule xuyên tenant dùng tiền tố riêng.',
    'Chống trùng: <code>SET … NX EX</code> với <code>event_id</code>; thấy rồi thì bỏ qua.',
  ],
  use: [
    'Đếm số lần đăng nhập sai của một IP trên một tenant trong 5 phút.',
    'Đếm số tenant khác nhau mà một IP đã thử trong 10 phút.',
    'Chặn việc tạo lại cùng một alert trong thời gian cooldown.',
  ],
  issues: [
    ['Dùng chung Redis với blocky', 'Bộ đếm của CyberShield tranh bộ nhớ với cache của ứng dụng; một bên đầy thì bên kia bị đẩy khóa.', 'Dùng một Redis riêng cho CyberShield, hoặc ít nhất một database và giới hạn bộ nhớ riêng. Không đặt chính sách xóa khóa tùy ý cho bộ đếm.'],
    ['Bộ nhớ tăng khi bị tấn công diện rộng', 'Mỗi IP mới là một khóa mới.', 'Mọi khóa có thời hạn bằng cửa sổ; giới hạn số thành viên của một tập; theo dõi số khóa trên Grafana.'],
    ['Mất bộ đếm khi Redis khởi động lại', 'Không bật lưu xuống đĩa.', 'Chấp nhận được: cửa sổ chỉ vài phút, bộ đếm tự dựng lại. Ghi rõ rằng trong lúc đó có thể sót một alert.'],
    ['Lệch đồng hồ giữa các worker', 'Điểm số lấy theo giờ của worker.', 'Dùng thời điểm xảy ra của event, không dùng giờ của worker.'],
  ],
  stack: 'Redis; tập có thứ tự + script Lua; client Go: go-redis',
  live: () => `Mô phỏng giả định ${ATTACKERS} đối tượng tấn công, ngưỡng ${THRESHOLD} lần. Mỗi (rule, tenant, đối tượng) một bộ đếm riêng.`,
};
