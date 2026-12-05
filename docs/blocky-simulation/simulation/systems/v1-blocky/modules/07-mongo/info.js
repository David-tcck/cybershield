// Nội dung giải thích khi bấm vào module "mongo".
SHORT.mongo = 'MongoDB';
INFO.mongo = {
  title: 'MongoDB: mỗi tenant một database riêng', tag: 'Đang chạy · cách ly ở mức database',
  role: 'Phần lớn dữ liệu nghiệp vụ của v1 nằm ở đây: hội thoại, bot, ghi chú, cấu hình, người dùng. Điểm đáng chú ý nhất là cách tách tenant: không dùng chung bảng rồi lọc theo cột, mà mỗi tenant có hẳn một database riêng trong cùng một cụm MongoDB.',
  how: [
    'Một tiến trình MongoDB, rất nhiều database, mỗi tenant một cái.',
    'Database <code>master</code> giữ sổ đăng ký tenant và các bảng dùng chung.',
    'Mỗi truy vấn hỏi ngữ cảnh request để lấy tên database rồi mới mở collection.',
    'Các database hệ thống như <code>admin</code>, <code>config</code>, <code>local</code> được loại khỏi danh sách tenant.',
    'Pool kết nối dùng chung cho mọi database, nên số tenant tăng không tự nhân số kết nối lên.',
    'Đây là cách ly mạnh hơn Postgres: nhầm database thì không có dữ liệu để đọc, chứ không đọc nhầm sang tenant khác.',
  ],
  use: [
    'Đọc lịch sử hội thoại của một người dùng.',
    'Lấy cấu hình của một bot.',
    'Liệt kê các tenant đang hoạt động cho công việc quản trị.',
  ],
  issues: [
    ['Pool kết nối cạn làm mọi tenant chờ', 'Pool dùng chung. Một truy vấn chậm giữ kết nối lâu, các request khác xếp hàng.', 'Tăng kích thước pool, đặt trần thời gian truy vấn, và tìm truy vấn thiếu chỉ mục.'],
    ['Quét toàn bộ danh sách database làm chậm thao tác quản trị', 'Một số công việc duyệt hết mọi database để gom dữ liệu.', 'Chỉ chạy những việc đó theo lịch ngoài giờ cao điểm, không đặt trên đường đi của request.'],
    ['Thiếu chỉ mục ở một tenant mà không thấy ở tenant khác', 'Mỗi database có bộ chỉ mục riêng, một tenant mới có thể thiếu.', 'Có bước kiểm tra và tạo chỉ mục khi onboard, chạy lại được bất cứ lúc nào.'],
    ['Số database tăng theo số tenant làm tốn bộ nhớ metadata', 'Mỗi database tốn một phần tài nguyên cố định.', 'Theo dõi số database, dọn tenant đã rời đi, cân nhắc gộp tenant rất nhỏ.'],
  ],
  stack: 'MongoDB, truy cập bằng pymongo qua lớp bọc chọn database theo ngữ cảnh',
  live: (r) => `${fmt(r.mongoQ)} truy vấn/giây trên ${nf.format(P.tenants)} database. Sức chứa pool ≈ ${fmt(r.mongoCap)}/giây.${r.mongoOver > 1 ? ' Pool đang cạn.' : ''}`,
};
