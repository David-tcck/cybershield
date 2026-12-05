SHORT.agent = 'Agent';
INFO.agent = {
  title: 'mastra-operators: bộ chạy agent',
  tag: 'Lõi AI',
  role: 'Trái tim của sản phẩm phiên bản 2. Nhận câu hỏi, chọn công cụ, gọi mô hình, đọc tri thức, rồi trả câu trả lời về theo từng mẩu chữ. Dựng trên Mastra, và là nơi tập trung nhiều phụ thuộc nhất trong repo.',
  how: [
    'Một lượt của agent gồm nhiều bước: hiểu câu hỏi, chọn công cụ, gọi mô hình, ghép câu trả lời.',
    'Công cụ gồm tìm trong knowledge base, gọi API bên ngoài qua integrations, chạy mã trong sandbox.',
    'Gọi mô hình luôn đi qua LiteLLM, không gọi thẳng nhà cung cấp.',
    'Đọc bộ nhớ dài hạn từ service memory để nhớ giữa các cuộc trò chuyện.',
    'Vẫn còn khoảng hai mươi lăm điểm gọi sang blocky, trong đó chừng ba điểm chạy trong mỗi lượt agent bình thường.',
    'Vẫn đọc collection documents-text-data trong MongoDB của blocky để lấy chữ đã bóc từ tài liệu.',
    'Trả kết quả về mặt tiền theo dòng sự kiện, nên người dùng thấy chữ hiện dần.',
  ],
  use: [
    'Trả lời một câu hỏi dựa trên tài liệu nội bộ của tổ chức.',
    'Chạy một tác vụ nhiều bước, ví dụ soạn một bản trình bày.',
    'Gọi một hệ thống bên ngoài thay người dùng, ví dụ tra một phiếu công việc.',
  ],
  issues: [
    ['Một lượt agent chạm quá nhiều service', 'Mỗi lượt gọi nhiều service, nên một service chậm làm cả lượt chậm theo.', 'Đặt hạn thời gian cho từng lời gọi và suy giảm có kiểm soát, đừng chờ vô hạn. Quy tắc bounded-client-startup của repo sinh ra từ đúng loại sự cố này.'],
    ['Phụ thuộc còn lại vào blocky', 'Bỏ blocky là hỏng lượt agent và tra cứu chữ của tài liệu.', 'Dựng đường riêng cho phiên bản 2 trước, chạy song song, chỉ cắt khi không còn ai gọi. Không bao giờ để phiên bản 2 quay về gọi blocky khi lỗi.'],
    ['Chờ cờ tính năng vô hạn lúc khởi động', 'Thiếu khóa của Unleash thì client không đồng bộ được và lời chờ không bao giờ trả về, làm mọi request treo.', 'Đặt hạn thời gian cho mọi lời chờ phụ thuộc bên ngoài, khởi động ở trạng thái suy giảm và ghi log rõ ràng.'],
  ],
  stack: 'Mastra trên Bun, Hono, Postgres, NATS, LiteLLM. Cổng 4111, và cổng này cũng là cổng khi triển khai vì không môi trường nào đặt lại.',
  live: (r) => `${fmt(r.agentTurns)} lượt agent/giây, ${fmt(r.toolCalls)} lượt gọi công cụ/giây`,
};
