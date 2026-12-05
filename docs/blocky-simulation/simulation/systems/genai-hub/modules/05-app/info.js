SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà genai-hub sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'genai-hub trả lời đúng một câu hỏi, nhưng là câu hỏi mọi lượt chat đều cần: tenant này lúc này được dùng những mô hình nào, với giá nào, và nếu mô hình chính hỏng thì rơi về đâu. Nó không gọi mô hình, nó chỉ giữ sự thật về mô hình.',
  how: [
    'Giữ danh mục mô hình cùng nhà cung cấp, thuộc tính, trạng thái vòng đời và biểu tượng.',
    'Đánh dấu mô hình là bản thử, bản chính thức, có sẵn hay đã bật ở mức nền tảng.',
    'Giữ sổ giá và lịch sử thay đổi giá, nên quy đổi được token thành tiền ở nơi khác.',
    'Cấp mô hình cho tenant, theo từng cái hoặc cấp hàng loạt.',
    'Giữ mặc định cho tenant mới, nên tenant vừa tạo đã có sẵn mô hình dùng được.',
    'Giữ bộ định tuyến tự động theo tenant và cấu hình dự phòng khi mô hình chính hỏng.',
    'Có phần đánh giá mô hình và phần vận hành cho nhân viên.',
    'Phơi riêng đường công khai, tách khỏi đường quản trị, để lộ ít thông tin nhất có thể.',
  ],
  use: [
    'mastra-operators hỏi tenant này dùng được mô hình nào trước khi gọi.',
    'Nhân viên duyệt một mô hình mới và cấp cho một tenang cụ thể.',
    'Cấu hình mô hình dự phòng cho khi nhà cung cấp chính lỗi.',
  ],
  issues: [
    ['Danh mục nằm trên đường nóng của chat', 'Mỗi lượt chat đều cần biết mô hình nào dùng được, nên genai-hub chậm là cả nền tảng chậm.', 'Cache ánh xạ theo tenant ở phía gọi, với thời hạn ngắn và đường làm mới khi có thay đổi.'],
    ['Lộ mô hình chưa duyệt ra đường công khai', 'Danh mục chứa cả mô hình đang thử và mô hình nội bộ.', 'Giữ đường công khai tách hẳn, và có kiểm thử riêng cho ranh giới phơi bày, như các tệp exposure trong mã.'],
    ['Giá sai làm sai cả hóa đơn', 'Sổ giá là nguồn cho mọi tính toán chi phí ở analytics và reporting.', 'Giữ lịch sử thay đổi giá và áp theo thời điểm dùng, đừng áp giá hiện tại cho dữ liệu cũ.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
