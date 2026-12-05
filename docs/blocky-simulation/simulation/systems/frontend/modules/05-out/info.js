SHORT.out = 'Gọi ra';
INFO.out = {
  title: 'Gọi ra: những service mà service này cần',
  tag: 'Phụ thuộc',
  role: 'Service này không tự trả lời được mọi thứ. Nó gọi Zitadel (userinfo), integrations (danh bạ tổ chức), workspace, knowledge-service, workflows, genai-hub, Unleash qua proxy cờ. Mỗi phụ thuộc là một chỗ có thể chậm hoặc chết, nên lời gọi nào cũng cần hạn thời gian.',
  how: [
    'Phụ thuộc hiện tại: Zitadel (userinfo), integrations (danh bạ tổ chức), workspace, knowledge-service, workflows, genai-hub, Unleash qua proxy cờ.',
    'Gọi qua thư viện client sinh sẵn trong libs/, không tự dựng URL bằng tay.',
    'URL của từng service đọc từ biến môi trường, mặc định trong mã nguồn là localhost.',
    'Thiếu URL trong cấu hình đã triển khai thì lời gọi hỏng im lặng, và với bên gọi kiểu từ chối an toàn thì hiện ra thành lỗi phân quyền.',
    'Mọi lời chờ một phụ thuộc bên ngoài phải có hạn thời gian, và khi hết hạn thì suy giảm có kiểm soát chứ không treo.',
  ],
  use: [
    'Lấy một mẩu dữ liệu mà bối cảnh khác sở hữu.',
    'Nhờ một service khác ra quyết định thay vì tự quyết.',
    'Gọi một hệ thống bên ngoài qua lớp kết nối.',
  ],
  issues: [
    ['Thiếu URL của service đích khi triển khai', 'Mã nguồn để mặc định localhost, nên trong pod lời gọi hỏng mà trông như lỗi phân quyền.', 'Thêm URL vào cấu hình đã triển khai ở mọi môi trường, và ghi rõ URL trong log khi lỗi, kèm cảnh báo khi đang dùng localhost ngoài môi trường local.'],
    ['Lời chờ không có hạn thời gian', 'Phụ thuộc treo thì request treo theo, không có lỗi nào được ghi ra.', 'Đặt hạn thời gian cho mọi lời gọi, khởi động ở trạng thái suy giảm và ghi log rõ ràng.'],
    ['Phụ thuộc chậm làm hỏng cả chuỗi', 'Một service chậm kéo theo mọi service gọi nó.', 'Đặt hạn ngắn, có đường suy giảm, và đừng thử lại vô hạn.'],
  ],
  stack: 'Thư viện client trong libs/ (dùng các thư viện @botticelli/client-* để gọi service), cấu hình URL theo biến môi trường.',
  live: (r) => `${fmt(r.calls)} lời gọi ra/giây, ${fmt(r.outFail)}/giây hỏng`,
};
