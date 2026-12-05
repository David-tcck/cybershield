SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà access sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'Nơi access trả lời đúng một loại câu hỏi: ai là ai trong tổ chức này, và họ được dùng gì. Nó giữ sổ khóa API, vai trò, nhóm, chính sách truy cập tính năng, và là mặt điều khiển của OpenFGA, tức là chỗ ghi quan hệ quyền vào chứ không chỉ đọc ra.',
  how: [
    'Giữ sổ khóa API và điểm phân giải theo kiểu phantom token, nên khóa mờ không bao giờ đi sâu vào trong nền tảng.',
    'Giữ vai trò tùy biến và nhóm, cùng chính sách quyết định một tính năng có mở cho một người dùng không.',
    'Là mặt điều khiển của OpenFGA: ghi quan hệ vào store, áp mô hình, chứ không chỉ hỏi.',
    'Có đường đồng bộ thư mục để nhận người dùng và nhóm từ hệ thống danh tính của khách hàng.',
    'Công bố sự kiện khi một người dùng bị vô hiệu hóa, bị xóa, hoặc bị gỡ khỏi một nhóm, để bối cảnh khác tự dọn.',
    'Có khu quản trị riêng cho nhân viên vận hành, tách khỏi đường của người dùng thường.',
  ],
  use: [
    'Một quản trị của tổ chức tạo khóa API rồi thu hồi nó vài tháng sau.',
    'Một service hỏi người dùng này có được dùng tính năng workflow không.',
    'Gỡ một người rời công ty khỏi mọi nhóm, và các bối cảnh khác tự dọn theo sự kiện.',
  ],
  issues: [
    ['Người dùng bị gỡ nhưng quyền còn sót ở nơi khác', 'Bối cảnh khác giữ bản sao quan hệ quyền, nếu không nghe sự kiện thì bản sao đó cũ.', 'Công bố sự kiện vô hiệu hóa và xóa, và bên nghe phải chịu được việc nhận lại cùng một sự kiện.'],
    ['Khóa API bị thu hồi vẫn dùng được một lúc', 'Phantom token đã phát ra vẫn còn hạn sau khi khóa gốc bị thu.', 'Giữ hạn của phantom token thật ngắn, và kiểm lại trạng thái khóa ở đường phân giải.'],
    ['Lời gọi tới OpenFGA timeout 10 giây', 'Namespace chưa có trong danh sách cho phép nên gói tin bị thả, không bị từ chối.', 'Thêm namespace vào openfga.fromNamespaces ở mọi môi trường. Đây chính là ca đã tốn nhiều giờ khi đưa access lên lần đầu.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
