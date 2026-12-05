SHORT.authz = 'Phân quyền';
INFO.authz = {
  title: 'Phân quyền: hỏi OpenFGA người này có được phép không',
  tag: 'Phân quyền',
  role: 'Biết người gọi là ai rồi thì còn phải biết họ được làm gì. Service này hỏi OpenFGA theo quan hệ, ví dụ người dùng có phải người xem của knowledge_base này không.',
  how: [
    'Câu hỏi điển hình: người dùng có quan hệ viewer với knowledge_base không.',
    'OpenFGA nằm trong namespace riêng, sau tường lửa chặn mặc định.',
    'Namespace của service phải nằm trong danh sách cho phép openfga.fromNamespaces ở MỌI môi trường.',
    'Thiếu danh sách cho phép thì gói tin bị thả im lặng, hiện ra thành timeout 10 giây chứ không phải lỗi từ chối.',
    'Sai URL thì bị từ chối kết nối ngay, sai token thì trả 401. Timeout là dấu hiệu riêng của chính sách mạng.',
  ],
  use: [
    'Kiểm một người dùng có được đọc một đối tượng cụ thể không.',
    'Liệt kê những đối tượng mà một người dùng được xem.',
    'Cấp hoặc thu quyền cho một nhóm.',
  ],
  issues: [
    ['Timeout 10 giây khi gọi OpenFGA', 'Namespace chưa có trong danh sách cho phép nên gói tin bị thả, không phải bị từ chối.', 'Thêm namespace vào openfga.fromNamespaces ở cả bốn môi trường cùng lúc. Quy tắc openfga-client-onboarding của repo ghi lại đúng ca này.'],
    ['Chỉ sửa một môi trường', 'Sửa htz-dev xong thì staging và prod vẫn hỏng y hệt.', 'Sửa mọi môi trường trong cùng một thay đổi.'],
    ['Mô hình quan hệ lệch với mã nguồn', 'Mô hình đổi nhưng service vẫn hỏi theo quan hệ cũ.', 'Giữ mô hình trong mã nguồn, áp dụng lúc khởi động, và kiểm thử với store thật.'],
  ],
  stack: '@botticelli/authz và OpenFGA. Chính sách mạng dùng Cilium ở htz-dev, staging và prod, Calico ở stackit.',
  live: (r) => `${fmt(r.denied)}/giây bị từ chối quyền`,
};
