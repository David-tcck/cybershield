// Nội dung giải thích khi bấm vào module "detector": tên ngắn (SHORT) và bảng chi tiết (INFO).
SHORT.detector = 'Detection';
INFO.detector = {
  title: 'Detection worker — phát hiện tấn công (Go)', tag: 'Mới · consumer group của topic normalized',
  role: 'Với mỗi event, kiểm tra các rule đang bật. Khi số lần khớp trong cửa sổ thời gian đạt ngưỡng thì sinh một alert kèm bằng chứng. Mọi bộ đếm đều tính riêng theo tenant; riêng một loại rule cố ý nhìn xuyên tenant.',
  how: [
    'Rule ngưỡng: đếm event khớp điều kiện theo một khóa trong cửa sổ trượt. Ví dụ: 10 lần đăng nhập sai của cùng (tenant, IP) trong 5 phút.',
    'Rule đếm giá trị khác nhau: ví dụ một IP chạm 30 đường dẫn hoặc 20 cổng khác nhau trong 1 phút (quét).',
    'Rule xuyên tenant: một IP đăng nhập sai trên 5 tenant khác nhau trong 10 phút. Hệ thống một tenant không thấy được kiểu tấn công này.',
    'Rule lệch tenant: tenant trong token khác tenant mà request chạm tới. Blocky cách ly Postgres bằng <code>search_path</code> đặt đúng ở từng request, nên đây là sai lệch nguy hiểm nhất.',
    'Bộ đếm nằm trên Redis nên mọi bản worker dùng chung và không mất khi worker khởi động lại.',
    'Chống bão alert: mỗi (rule, tenant, đối tượng) chỉ có một alert đang mở; các lần khớp sau chỉ tăng số lần xuất hiện.',
  ],
  use: [
    'Brute-force đăng nhập vào một tenant.',
    'Dò mật khẩu rải trên nhiều tenant từ một IP.',
    'Một tài khoản export tài liệu hàng loạt (dấu hiệu lấy cắp dữ liệu).',
    'Quét đường dẫn API hoặc quét cổng trong cụm.',
    'Lưu lượng bất thường của một tenant so với ngưỡng của chính nó.',
  ],
  issues: [
    ['Báo động giả với tenant lớn', 'Ngưỡng chung cho mọi tenant; tenant nghìn người dùng tự nhiên có nhiều lần đăng nhập sai hơn.', 'Cho phép ngưỡng riêng theo tenant; đếm theo (tenant, IP) hoặc (tenant, user) thay vì theo tenant.'],
    ['Văn phòng dùng chung một IP', 'Nhiều người sau một NAT cùng đăng nhập sai.', 'Kết hợp IP với user_id; danh sách IP tin cậy theo tenant.'],
    ['Rule lệch tenant không có dữ liệu', 'blocky chưa ghi ra tenant thực sự được chạm tới.', 'Cần blocky ghi thêm schema / database đã dùng trong mỗi request. Đây là thay đổi phía blocky, phải được đội đó đồng ý.'],
    ['Phát hiện trễ', 'Lag trên Kafka cao.', 'Xem module Kafka và Normalizer; alert ghi rõ thời điểm xảy ra và thời điểm phát hiện để thấy độ trễ.'],
    ['Đếm sai khi xử lý lại', 'Cùng một event được đếm hai lần sau khi worker khởi động lại.', 'Bộ đếm dùng tập có thứ tự với thành viên là <code>event_id</code>, nên thêm lần hai không làm tăng số đếm.'],
    ['DDoS tạo bão alert', 'Hàng chục nghìn IP cùng vượt ngưỡng trong vài phút.', 'Gộp theo fingerprint vốn đã giới hạn một alert cho mỗi (rule, tenant, đối tượng), nhưng khi đối tượng là hàng chục nghìn IP thì vẫn ngập. Thêm một rule cấp trên: khi số alert cùng loại của một tenant vượt ngưỡng thì gộp thành một alert “đang bị tấn công diện rộng” và tạm dừng rule chi tiết.'],
  ],
  stack: 'Go; rule lưu trong PostgreSQL, nạp vào bộ nhớ và làm mới định kỳ; bộ đếm trên Redis',
  live: (r) => `Tồn ${fmt(r.lagD)} message chờ đánh giá. Độ trễ phát hiện ở partition chậm nhất: ${fmtWait(r.wait)}.`,
};
