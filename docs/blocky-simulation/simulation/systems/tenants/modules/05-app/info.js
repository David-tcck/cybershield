SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà tenants sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'tenants giữ bản ghi tenant chuẩn và những thiết lập mà sản phẩm đọc mỗi khi chạy: guardrail, thiết lập mô hình, chính sách phiên. Nó cũng cấp phát database theo tenant ngay lúc chạy, nên đây là một trong hai chỗ trong repo mà một migration phá hủy trỏ nhầm sẽ phạm vào dữ liệu khách hàng thật.',
  how: [
    'Giữ bản ghi tenant chuẩn, dùng chung cho cả sản phẩm.',
    'Giữ thiết lập guardrail và embedding theo từng tổ chức, là thứ agent đọc trước khi trả lời.',
    'Giữ chính sách phiên, quyết định một phiên trò chuyện sống bao lâu.',
    'Cấp phát database theo tenant ngay lúc chạy, cùng kiểu với knowledge-service.',
    'Có đường riêng cho nhân viên Blockbrain dưới /api/v1/staff/tenants, tách khỏi đường của khách hàng.',
  ],
  use: [
    'Agent đọc guardrail của tổ chức trước khi sinh câu trả lời.',
    'Quản trị của tổ chức đổi mô hình mặc định cho cả tenant.',
    'Nhân viên Blockbrain tạo bản ghi tenant khi cấp phát khách hàng mới.',
  ],
  issues: [
    ['Migration phá hủy trỏ vào database dùng chung', 'Database được cấp lúc chạy, nên một migration sai phạm vào dữ liệu khách hàng và không có đường lùi.', 'Không bao giờ trỏ migration phá hủy vào database dùng chung. Quy tắc atrio-v1-safety của repo nêu đích danh tenants và knowledge-service ở điểm này.'],
    ['Thiết lập đọc quá nhiều lần', 'Mỗi lượt agent đều đọc guardrail, nên tải dồn vào đây.', 'Nhớ tạm ở phía gọi với thời gian sống ngắn, và xóa khi thiết lập đổi.'],
    ['Thiết lập mới không có giá trị mặc định', 'Thêm một thiết lập mà tenant cũ chưa có giá trị thì đường đọc hỏng.', 'Luôn có giá trị mặc định an toàn ở phía đọc, đừng dựa vào việc mọi hàng đã được lấp đầy.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
