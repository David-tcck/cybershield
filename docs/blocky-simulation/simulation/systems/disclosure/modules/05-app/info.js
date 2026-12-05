SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà disclosure sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'disclosure quyết dữ liệu nào được rời nền tảng. Mỗi nơi nhận dữ liệu phải đăng ký thành một sink, mỗi lần tiết lộ phải có đồng ý, và người được phép tiết lộ phải được cấp quyền riêng. Nó từ chối giao một bản ghi khi chính sách xuất của nền tảng không cho phép luồng đó.',
  how: [
    'Mỗi nơi nhận dữ liệu phải đăng ký thành một sink, không có sink ẩn danh.',
    'Việc đồng ý có vòng đời riêng: đề xuất, duyệt, từ chối, thu hồi.',
    'Quyền tiết lộ cấp cho từng người, cấp được thì thu hồi được.',
    'Có đồng ý ở mức nền tảng, ví dụ cho phép gửi nội dung tới nhà cung cấp mô hình nào.',
    'Có hạn mức, và sự kiện khi hạn mức được xóa.',
    'Từ chối là kết quả hợp lệ, không phải lỗi, nên bên gọi phải xử lý được việc bị từ chối.',
  ],
  use: [
    'Chặn một đường xuất dữ liệu chưa được chính sách cho phép.',
    'Ghi lại việc một tổ chức đồng ý cho dùng nhà cung cấp mô hình nào.',
    'Thu hồi quyền tiết lộ của một người sau khi họ đổi vai trò.',
  ],
  issues: [
    ['Đường xuất mới đi vòng qua chính sách', 'Một tính năng mới thêm đường gửi dữ liệu ra mà không hỏi disclosure.', 'Mọi sink phải đăng ký, và việc giao dữ liệu đi qua đúng một cửa. Thêm đường mới mà không qua đây là một lỗi chặn trong review.'],
    ['Đồng ý thu hồi rồi nhưng nơi khác chưa biết', 'Bối cảnh khác giữ bản sao trạng thái đồng ý.', 'Công bố sự kiện thu hồi, và bên nghe phải áp dụng ngay chứ không chờ chu kỳ làm mới.'],
    ['Từ chối bị xử lý như lỗi hệ thống', 'Bên gọi coi 403 là sự cố nên thử lại mãi.', 'Nói rõ từ chối là kết quả hợp lệ kèm lý do, và bên gọi dừng lại thay vì thử lại.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
