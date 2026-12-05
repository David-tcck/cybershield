// Nội dung giải thích khi bấm vào module "telemetry".
SHORT.telemetry = 'Alloy và Loki';
INFO.telemetry = {
  title: 'Alloy và Loki: log đi từ container ra màn hình của bạn', tag: 'Đang chạy · ba việc khác nhau',
  role: 'blocky không tự gửi log đi đâu cả. Nó chỉ in JSON ra màn hình. Kubernetes ghi thành file trên máy chủ, Alloy đọc file đó rồi gắn nhãn và gửi đi, Loki cất và cho tìm, Grafana hiển thị và phân quyền. Ba chặng này là ba việc khác nhau chứ không phải ba bước thừa của cùng một việc.',
  how: [
    'blocky in mỗi dòng log dạng JSON ra stdout, không chờ ai, không giữ gì trong bộ nhớ.',
    'Mọi dòng log tự động mang sẵn tenant, mã người dùng và địa chỉ email của người dùng.',
    'Alloy chạy một bản trên mỗi máy chủ, đọc file log rồi hỏi Kubernetes để gắn nhãn môi trường, deployment, pod.',
    'Gắn nhãn là việc blocky không tự làm được, vì nó không biết mình đang chạy trong pod nào.',
    'Loki chỉ đánh chỉ mục phần nhãn, còn nội dung thì nén và cất vào kho rẻ. Đó là cách nó tiết kiệm so với Elasticsearch.',
    'Tenant nằm trong nội dung chứ không phải nhãn, vì vài trăm giá trị nhãn sẽ làm nổ chỉ mục của Loki.',
    'Có hai Grafana riêng, một cho môi trường dev, một cho production, để tách quyền đọc log.',
  ],
  use: [
    'Tìm nguyên nhân một lỗi vừa xảy ra trên production.',
    'Lọc log của đúng một tenant khi khách hàng báo sự cố.',
    'Đặt cảnh báo khi số lỗi vượt ngưỡng.',
  ],
  issues: [
    ['Log chứa email của người dùng thật', 'Mọi dòng log đều mang sẵn trường email vì nó được gắn tự động ở tầng ghi log.', 'Đây là dữ liệu cá nhân nằm trong log. Cân nhắc bỏ email và chỉ giữ mã người dùng, hoặc che bớt ở Alloy trước khi gửi đi.'],
    ['Lọc theo tenant chậm', 'Tenant không phải nhãn nên Loki phải mở từng dòng ra đọc.', 'Chấp nhận đánh đổi này. Lấy tenant làm nhãn sẽ nhân số luồng lên theo số tenant và làm Loki ngốn bộ nhớ.'],
    ['Tìm nhầm Grafana nên tưởng không có log', 'Log production đã chuyển sang Grafana riêng, truy vấn ở Grafana cũ trả về rỗng mà không báo lỗi.', 'Xác định môi trường trước, rồi mới chọn Grafana. Kết quả rỗng thường là sai nơi hỏi chứ không phải thật sự không có log.'],
    ['Đặt sai tên deployment thì không ra dòng nào', 'Nhãn deployment là tên Helm sinh ra, không phải tên service.', 'Liệt kê giá trị nhãn có thật trước khi viết truy vấn, đừng đoán theo tên service.'],
    ['Log đăng nhập không có ở đây', 'Việc đăng nhập xảy ra ở Zitadel chứ không ở blocky.', 'Tìm trong Zitadel. Đây là câu hỏi hay gặp khi làm audit.'],
  ],
  stack: 'Grafana Alloy chạy trên mỗi máy chủ, Loki, Grafana, log dạng JSON in ra stdout',
  live: (r) => `${fmt(r.logLines)} dòng log mỗi giây rời khỏi cụm. Mỗi dòng mang sẵn nhãn tenant, mã người dùng và email.`,
};
