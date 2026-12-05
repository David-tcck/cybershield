SHORT.caller = 'Bên gọi';
INFO.caller = {
  title: 'Bên gọi: ai gõ cửa service này',
  tag: 'Đầu vào',
  role: 'Service này không tự chạy một mình. Lưu lượng của nó đến từ <b>frontend và backoffice</b>: hiển thị danh sách người dùng, nhóm, vai trò và khóa API của một tổ chức., <b>Các service khác của Atrio</b>: hỏi một người dùng có quyền dùng một tính năng không, hoặc phân giải một khóa API., <b>gateway-auth</b>: phân giải khóa <code>sk-…</code> theo kiểu phantom token., <b>Đồng bộ thư mục</b>: đẩy người dùng và nhóm từ hệ thống danh tính của khách hàng sang.. Mỗi lời gọi đều mang theo token của người dùng hoặc phantom token của một hệ thống, cùng bối cảnh tenant.',
  how: [
    'Bên gọi hiện tại: <b>frontend và backoffice</b>: hiển thị danh sách người dùng, nhóm, vai trò và khóa API của một tổ chức., <b>Các service khác của Atrio</b>: hỏi một người dùng có quyền dùng một tính năng không, hoặc phân giải một khóa API., <b>gateway-auth</b>: phân giải khóa <code>sk-…</code> theo kiểu phantom token., <b>Đồng bộ thư mục</b>: đẩy người dùng và nhóm từ hệ thống danh tính của khách hàng sang..',
    'Mọi lời gọi đi qua Tyk gateway, không ai gọi thẳng vào pod.',
    'Lời gọi của người dùng mang JWT của Zitadel, lời gọi máy sang máy mang phantom token do gateway-auth phát.',
    'Bối cảnh tenant đi kèm trong token hoặc trong tiêu đề request, service không tự đoán.',
  ],
  use: [
    'Mặt tiền hiển thị dữ liệu mà service này sở hữu.',
    'Một service khác cần một quyết định mà chỉ service này trả lời được.',
    'Một tác vụ nền chạy theo lịch và gọi vào đây.',
  ],
  issues: [
    ['Bên gọi không gửi đủ bối cảnh tenant', 'Thiếu tenant thì service không biết đọc dữ liệu ở đâu, và đoán là rò dữ liệu chéo tenant.', 'Từ chối sớm với lỗi rõ ràng, đừng đoán tenant mặc định.'],
    ['Thêm dấu gạch chéo cuối đường dẫn', 'Hono không khớp đường dẫn thừa dấu gạch chéo, nên trả về 404 dù mã nguồn đúng.', 'Bỏ dấu gạch chéo trước phần truy vấn khi dựng URL ở phía gọi.'],
    ['URL của service chưa có trong cấu hình đã triển khai', 'Mã nguồn để mặc định là localhost, nên khi triển khai lời gọi hỏng im lặng.', 'Thêm URL vào cấu hình đã triển khai ở mọi môi trường, và ghi URL vào log khi lỗi.'],
  ],
  stack: 'Bên gọi dùng thư viện client sinh sẵn trong libs/, ví dụ @botticelli/client-access. Gateway là Tyk OSS.',
  live: (r) => `${fmt(r.inn)} lời gọi/giây đi vào service`,
};
