// Nội dung giải thích khi bấm vào module "litellm".
SHORT.litellm = 'LiteLLM';
INFO.litellm = {
  title: 'LiteLLM: cửa duy nhất đi ra mọi nhà cung cấp LLM', tag: 'Đang chạy · điểm hỏng đơn lẻ có chủ ý',
  role: 'Quy tắc của repo rất rõ: mọi lệnh gọi mô hình ngôn ngữ phải đi qua LiteLLM, cấm gọi thẳng tới nhà cung cấp. Đổi lại là kiểm soát được chi phí theo tenant, định tuyến theo bí danh mô hình, và xoay khóa tập trung. Cái giá phải trả là khi nó chết thì mọi tính năng AI chết theo.',
  how: [
    'Mọi service gọi LLM đều trỏ vào địa chỉ của LiteLLM, không dùng địa chỉ của nhà cung cấp.',
    'Mỗi tenant có một team và một khóa ảo riêng, nên chi phí quy được về từng khách hàng.',
    'Mỗi lệnh gọi mang theo thông tin quy trách nhiệm: tenant, người dùng, hội thoại, loại hành động.',
    'Thiếu thông tin đó thì sự kiện rơi vào nhóm không xác định, và báo cáo tài chính sai mà không có cảnh báo nào.',
    'Bí danh mô hình cho phép đổi nhà cung cấp phía sau mà không sửa mã gọi.',
    'Có vài ngoại lệ được ghi thành tài liệu, chủ yếu là các giao thức thời gian thực LiteLLM chưa hỗ trợ.',
    'Một câu hỏi chat đi qua đây ba lần: viết lại câu hỏi, nhúng câu hỏi thành vector, rồi sinh câu trả lời. Lưu lượng vào LiteLLM lớn hơn số câu hỏi người dùng gõ.',
  ],
  use: [
    'Sinh câu trả lời cho một câu hỏi chat.',
    'Tạo vector cho tài liệu vừa nạp.',
    'Xem một tenant tiêu bao nhiêu tiền trong tháng.',
  ],
  issues: [
    ['LiteLLM chết là mọi tính năng AI chết', 'Mọi đường ra đều đi qua một chỗ.', 'Chạy nhiều bản sao, có chuỗi dự phòng giữa các nhà cung cấp, và để giao diện vẫn mở được khi phần AI hỏng.'],
    ['Thiếu thông tin quy trách nhiệm làm sai báo cáo chi phí', 'Một lệnh gọi quên gắn mã tổ chức sẽ rơi vào nhóm không xác định.', 'Gắn thông tin ở một lớp bọc chung thay vì ở từng chỗ gọi. Lỗi này im lặng hoàn toàn nên phải chặn từ thiết kế.'],
    ['Có người gọi thẳng nhà cung cấp cho nhanh', 'Dùng SDK mà quên đặt địa chỉ về LiteLLM là mặc định gọi thẳng.', 'Quy tắc trong repo cấm việc này và liệt kê sẵn các mẫu hay gặp. Lệnh gọi thẳng vô hình với hệ thống theo dõi chi phí.'],
    ['Một tenant tiêu quá nhanh', 'Không có trần chi tiêu theo tenant.', 'Đặt hạn mức trên team của tenant trong LiteLLM, cảnh báo khi sắp chạm.'],
  ],
  stack: 'LiteLLM proxy, mỗi tenant một team và một khóa ảo, sự kiện sử dụng đẩy qua NATS',
  live: (r) => P.litellmUp ? `${fmt(r.llm)} lượt gọi LLM mỗi giây, khoảng ${P.llmShare}% số request cần tới mô hình.` : `LiteLLM đang chết. ${fmt(r.llmFail)} request/giây cần AI đều hỏng.`,
};
