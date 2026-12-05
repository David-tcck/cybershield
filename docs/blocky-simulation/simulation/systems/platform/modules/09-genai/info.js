SHORT.genai = 'Mô hình';
INFO.genai = {
  title: 'Mô hình: genai-hub và LiteLLM',
  tag: 'Mô hình',
  role: 'Cửa duy nhất ra mọi mô hình ngôn ngữ. genai-hub là nguồn sự thật về thông tin mô hình: danh mục, vòng đời, ánh xạ theo tenant, cấu hình dự phòng. LiteLLM là chỗ lời gọi thật sự đi ra tới nhà cung cấp.',
  how: [
    'genai-hub giữ danh mục mô hình, trạng thái vòng đời, giá, và mô hình nào bật cho tenant nào.',
    'LiteLLM nhận lời gọi rồi chuyển tới nhà cung cấp tương ứng, nên phần còn lại của nền tảng chỉ biết một giao diện.',
    'Năm nơi gọi LiteLLM: genai-hub, knowledge-service, mastra-operators, memory, decision-map.',
    'Việc xếp hạng lại kết quả tìm cũng đi qua LiteLLM, tới một mô hình cross-encoder riêng.',
    'Không service nào gọi thẳng nhà cung cấp mô hình.',
  ],
  use: [
    'Đổi mô hình mặc định của một tenant mà không phải triển khai lại service nào.',
    'Thêm một mô hình mới vào danh mục rồi bật cho vài tenant trước.',
    'Chuyển sang mô hình dự phòng khi nhà cung cấp chính gặp sự cố.',
  ],
  issues: [
    ['LiteLLM chết là mọi tính năng AI chết', 'Mọi lời gọi mô hình đi qua một chỗ, nên chỗ đó hỏng là hỏng hết.', 'Cấu hình dự phòng trong genai-hub, đặt hạn thời gian rõ ràng, và báo lỗi tử tế thay vì treo.'],
    ['Danh mục mô hình lệch với thực tế nhà cung cấp', 'Nhà cung cấp bỏ một mô hình nhưng danh mục vẫn còn, nên lời gọi hỏng ở tận nơi.', 'Rà danh mục theo định kỳ và đánh dấu vòng đời, repo có skill genai-hub-curate cho việc này.'],
    ['Một tenant tiêu quá nhiều token', 'Chi phí mô hình dồn vào một tenant mà không ai thấy cho tới khi nhận hóa đơn.', 'Đẩy sự kiện dùng token lên NATS để analytics-service áp hạn mức Compute Block.'],
  ],
  stack: 'genai-hub là Hono trên Bun, cổng 4073. LiteLLM là dịch vụ Python chạy trong container, cổng 4001 khi chạy máy cá nhân, kèm một mô hình xếp hạng lại riêng.',
  live: (r) => `${fmt(r.llm)} lượt gọi mô hình/giây`,
};
