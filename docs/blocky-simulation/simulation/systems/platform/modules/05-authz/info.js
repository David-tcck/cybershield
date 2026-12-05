SHORT.authz = 'Quyền';
INFO.authz = {
  title: 'Quyền: OpenFGA và access',
  tag: 'Phân quyền',
  role: 'Trả lời câu hỏi người này có được làm việc này trên đối tượng kia không. OpenFGA giữ quan hệ quyền theo mô hình quan hệ, access là service quản lý khóa API, vai trò, nhóm và chính sách truy cập tính năng, đồng thời là mặt điều khiển của OpenFGA.',
  how: [
    'access giữ sổ khóa API và điểm phân giải theo kiểu phantom token, cùng vai trò, nhóm và chính sách truy cập tính năng.',
    'OpenFGA trả lời câu hỏi quan hệ: người dùng này có quan hệ gì với knowledge base hay workflow kia.',
    'Sáu nơi trong repo gọi OpenFGA: access, blocky, integrations, knowledge-service, workflows, workspace.',
    'OpenFGA chạy sau tường lửa mặc định chặn, nên mỗi service gọi nó đều phải nằm trong danh sách cho phép.',
    'Thiếu danh sách cho phép thì lời gọi bị thả im lặng và hiện ra thành timeout 10 giây, không phải lỗi từ chối.',
  ],
  use: [
    'Kiểm tra một người dùng có được đọc một knowledge base không.',
    'Cấp quyền chạy một workflow cho một nhóm người.',
    'Thu hồi một khóa API đang dùng.',
  ],
  issues: [
    ['Service mới gọi OpenFGA bị timeout 10 giây', 'Namespace của service chưa có trong danh sách cho phép, nên gói tin bị thả, không phải bị từ chối.', 'Thêm namespace vào openfga.fromNamespaces ở mọi môi trường cùng lúc. Quy tắc openfga-client-onboarding của repo mô tả đúng ca này, nó từng tốn nhiều giờ khi đưa access lên.'],
    ['Thiếu URL của service trong cấu hình đã triển khai', 'Mã nguồn để mặc định là localhost, nên khi triển khai lời gọi thất bại và hiện ra thành lỗi phân quyền.', 'Thêm URL của service đích vào cấu hình triển khai ở mọi môi trường, và ghi URL vào log khi lỗi.'],
    ['Mô hình quan hệ và mã nguồn lệch nhau', 'Mô hình trong OpenFGA đổi nhưng service vẫn hỏi theo quan hệ cũ.', 'Đưa mô hình vào mã nguồn và áp dụng khi khởi động, rồi kiểm thử với một store thật.'],
  ],
  stack: 'OpenFGA chạy riêng trong namespace openfga, access là Hono trên Bun với Postgres, cổng 4081. Chính sách mạng dùng Cilium ở htz-dev, staging và prod, Calico ở stackit.',
  live: (r) => `${fmt(r.denied)}/giây bị từ chối quyền`,
};
