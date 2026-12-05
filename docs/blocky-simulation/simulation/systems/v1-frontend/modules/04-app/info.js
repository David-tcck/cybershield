SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà v1-frontend sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'v1-frontend là mặt tiền của cả nền tảng cũ. Với kiến trúc, nó đáng chú ý ở chỗ nó là nơi những giới hạn thật sự được áp: danh sách định dạng tệp được nhận và trần dung lượng theo vai trò đều nằm trong mã của nó, chứ không ở backend.',
  how: [
    'Dựng bằng Next.js, chạy ở cổng 3000, và dùng Jest chứ không dùng vitest.',
    'Gọi blocky cho hầu hết dữ liệu, nên nó là bên phụ thuộc blocky nặng nhất.',
    'Giữ danh sách định dạng tệp được nhận trong constants/constant.tsx, áp ở utilities/common/fileValidate.tsx.',
    'Giữ trần dung lượng theo vai trò: 1 GB cho builder và quản trị, 100 MB cho người khác, 50 MB trong chat.',
    'Giữ trần riêng cho âm thanh và video là 25 MB. Trần thời lượng 1 tiếng có khai báo nhưng không chỗ nào áp.',
    'Có 828 tệp kiểm thử, chạy bằng Jest với số worker đọc từ BOTTICELLI_TEST_WORKERS.',
    'Bản dựng bật ignoreBuildErrors cho TypeScript, nên lỗi kiểu không chặn bản dựng.',
    'CI không chạy typecheck cho gói này, nên chỉ lượt gate ở máy mới bắt được lỗi kiểu.',
  ],
  use: [
    'Người dùng v1 mở trang, chat với bot, và nạp tài liệu vào Knowledge Bot.',
  ],
  issues: [
    ['Giới hạn chỉ nằm ở giao diện', 'Trần dung lượng và danh sách định dạng áp ở trình duyệt, nên bỏ qua giao diện là bỏ qua giới hạn.', 'Giới hạn phải được áp lại ở biên API. Đây đúng là chuỗi dẫn tới sự cố ở PDEV-11550.'],
    ['Không có lưới kiểu trong CI', 'Bản dựng bỏ qua lỗi TypeScript và CI không chạy typecheck cho gói này.', 'Chạy typecheck ở máy trước khi đẩy, theo quy tắc local-test-budget.'],
    ['Kiểm thử rất nặng', '828 tệp kiểm thử Jest, từng tạo một worker cho mỗi lõi và làm tràn swap.', 'jest.config.ts nay đọc BOTTICELLI_TEST_WORKERS và lùi về 50 phần trăm. Giữ nguyên biến đó nếu sửa tệp này.'],
    ['Đang trên đường nghỉ hưu', 'Cổng 3000 bị ghim và gói này đang được thay bằng frontend phiên bản 2.', 'Không thêm tính năng mới ở đây. Việc mới thuộc về gói frontend.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
