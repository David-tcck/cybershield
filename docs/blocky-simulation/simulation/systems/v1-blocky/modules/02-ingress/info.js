// Nội dung giải thích khi bấm vào module "ingress".
SHORT.ingress = 'Ingress';
INFO.ingress = {
  title: 'Cloudflare và Ingress controller: cửa vào cụm', tag: 'Đang chạy · khác nhau theo cụm',
  role: 'Mọi request từ Internet vào cụm đều qua đây trước. Đây là nơi chặn rẻ nhất: một request bị loại ở ingress không tốn một chút tài nguyên nào của blocky. Cấu hình khác nhau theo cụm, và đó là một nguồn bất ngờ.',
  how: [
    'Cloudflare đứng trước các host công khai, nhưng không phải host nào cũng được proxy.',
    'Ingress controller trong cụm định tuyến theo tên miền của tenant về đúng service.',
    'Giới hạn tốc độ đặt bằng annotation trên ingress, theo địa chỉ nguồn.',
    'Chặn ở đây là chặn rẻ nhất: chưa chạm tới pod, chưa mở kết nối database.',
    'Chính sách mạng trong cụm do Cilium lo ở AWS và Hetzner, do Calico lo ở STACKIT.',
    'Giới hạn kích thước request của Cloudflare là 100 MB, từng là thứ duy nhất chặn các file quá lớn.',
  ],
  use: [
    'Chặn một đợt quét tự động trước khi nó chạm vào blocky.',
    'Định tuyến tên miền mới của một tenant vừa onboard.',
    'Giảm tải khẩn cấp bằng cách siết giới hạn tốc độ.',
  ],
  issues: [
    ['Host không được Cloudflare proxy nên không có lớp bảo vệ nào', 'Một số host công khai để ở chế độ không proxy, nên transform rule và WAF không chạy.', 'Rà lại danh sách host, bật proxy, hoặc chấp nhận và bù bằng header do chính service đặt.'],
    ['Giới hạn tốc độ theo IP chặn nhầm cả văn phòng', 'Nhiều người dùng của một tenant đi chung một địa chỉ NAT.', 'Giới hạn theo tenant hoặc theo token thay vì theo IP, đặt ở Tyk chứ không ở ingress.'],
    ['Hai cụm cấu hình khác nhau nên lỗi chỉ xuất hiện ở một nơi', 'Cilium và Calico viết chính sách khác cú pháp, dễ lệch khi sửa tay.', 'Sửa đồng thời mọi overlay môi trường trong một lần thay đổi, đừng sửa riêng cụm đang gặp lỗi.'],
    ['Bỏ qua một giới hạn mà không biết nó đang bảo vệ gì', 'Giới hạn 100 MB bị coi là vật cản và bị đi vòng.', 'Trước khi nới một giới hạn, tìm xem phía sau nó cái gì đang được bảo vệ.'],
  ],
  stack: 'Cloudflare, Ingress controller trong Kubernetes, Cilium (AWS và Hetzner) hoặc Calico (STACKIT)',
  live: (r) => `Giới hạn ${nf.format(P.rateLimit)} request/giây. Đang nhận ${fmt(r.inn)}/giây${r.blocked > 1 ? `, chặn ${fmt(r.blocked)}/giây vì vượt trần.` : ', chưa chạm trần.'}`,
};
