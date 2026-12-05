SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà frontend sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'frontend là mặt tiền của Atrio. Điều quan trọng nhất về nó trong kiến trúc hiện nay là một điều phủ định: nó đã cắt hoàn toàn khỏi blocky. Người dùng lấy từ token và từ Zitadel userinfo, danh bạ tổ chức lấy từ integrations.',
  how: [
    'Dựng bằng React 19 với React Router 7, trước đây tên là Remix, chạy trên Bun và Vite.',
    'Dựng Docker nhiều tầng, tối ưu cho bản chạy thật.',
    'Đã xóa app/lib/blocky-api-client.ts cùng use-bot và use-update-insight ở PDEV-8321.',
    'use-user được giữ lại nhưng bỏ phần gọi blocky, nay nó đọc token.',
    'Phần còn sót lại của blocky trong gói này chỉ là văn bản: một ví dụ trong chú thích, một câu chữ giao diện, và một chú thích nữa.',
    'Đọc cờ tính năng bằng useFlag, với tenant và vai trò người dùng cấp từ FlagProvider ở một chỗ tập trung.',
    'Gửi tín hiệu giao diện tới product-insights, luôn khai nền tảng là v2.',
  ],
  use: [
    'Người dùng đăng nhập, mở không gian làm việc và chat với agent.',
    'Người dùng dựng một quy trình trên khung vẽ workflow.',
  ],
  issues: [
    ['Cờ tính năng lệch với backend', 'Giao diện bật tính năng còn backend đánh giá cờ ra sai là người dùng thấy lỗi ở thứ vừa được mời dùng.', 'Gửi đủ ngữ cảnh gồm tenant và vai trò ở mọi bên. Quy tắc feature-flag-parity nói rõ việc này.'],
    ['Cách suy ra chuỗi tenant chưa gom về một chỗ', 'Ứng dụng chính và phần cung cấp cho web component đang suy ra riêng.', 'Gom về một hàm duy nhất cho phía giao diện, như quy tắc feature-flag-parity đề nghị.'],
    ['Dấu vết blocky còn trong văn bản', 'Chú thích và câu chữ cũ dễ làm người đọc tưởng vẫn còn kết nối.', 'Đó chỉ là văn bản. Lời gọi đã bị xóa, và quy tắc atrio-v1-safety ghi rõ điều đó để không ai thêm lại.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
