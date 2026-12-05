SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà mastra-operators sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'Vòng lặp của agent: hiểu câu hỏi, chọn công cụ, gọi mô hình, ghép câu trả lời, lặp lại cho tới khi xong. Dựng trên Mastra. Đây là nơi một câu hỏi của người dùng biến thành nhiều lời gọi ra ngoài, nên nó vừa là phần tốn nhất vừa là phần dễ chậm nhất của nền tảng.',
  how: [
    'Một lượt gồm nhiều bước, mỗi bước có thể gọi mô hình hoặc gọi công cụ.',
    'Đọc định nghĩa agent từ workspace, guardrail và thiết lập mô hình từ tenants.',
    'Gọi mô hình luôn qua LiteLLM, không bao giờ gọi thẳng nhà cung cấp.',
    'Trả kết quả về theo luồng sự kiện, nên người dùng thấy chữ hiện dần thay vì chờ hết lượt.',
    'Công bố sự kiện khi lượt kết thúc, cho analytics và reporting tính mức dùng.',
    'Vẫn còn khoảng hai mươi lăm điểm gọi sang blocky, trong đó chừng ba điểm chạy mỗi lượt bình thường.',
    'Vẫn đọc collection documents-text-data trong MongoDB của blocky để lấy chữ đã bóc.',
  ],
  use: [
    'Trả lời một câu hỏi dựa trên tài liệu nội bộ, có trích dẫn.',
    'Chạy một tác vụ nhiều bước như soạn một bản trình bày.',
    'Gọi một hệ thống bên ngoài thay người dùng rồi tóm tắt kết quả.',
  ],
  issues: [
    ['Một lượt chạm quá nhiều service', 'Mỗi lượt gọi nhiều service, nên một service chậm làm cả lượt chậm theo.', 'Đặt hạn thời gian cho từng lời gọi và suy giảm có kiểm soát. Quy tắc bounded-client-startup của repo sinh ra từ đúng loại sự cố này.'],
    ['Phụ thuộc còn lại vào blocky', 'Bỏ blocky là hỏng lượt agent và việc tra chữ của tài liệu.', 'Dựng đường riêng cho phiên bản 2 trước, chạy song song, chỉ cắt khi hết người gọi. Không bao giờ để phiên bản 2 quay về gọi blocky khi lỗi.'],
    ['Chờ cờ tính năng vô hạn lúc khởi động', 'Thiếu khóa của Unleash thì client không đồng bộ xong và lời chờ không bao giờ trả về, làm mọi request treo mà không có lỗi nào được ghi.', 'Đặt hạn cho mọi lời chờ phụ thuộc bên ngoài, khởi động ở trạng thái suy giảm, ghi log rõ ràng.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
