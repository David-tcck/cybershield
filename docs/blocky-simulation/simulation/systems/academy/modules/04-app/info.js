SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà academy sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'academy là một sản phẩm nhỏ khép kín: nội dung khóa học, đường học, bài kiểm tra, và phần thưởng. Điểm đáng chú ý về kiến trúc là nó phục vụ cả giao diện lẫn API từ cùng một nguồn gốc, nên không có vấn đề cross-origin và không cần cấu hình CORS.',
  how: [
    'Giữ khóa học, bài học đã xuất bản, bài kiểm tra, cấp độ và huy hiệu trong Postgres.',
    'Theo dõi tiến độ từng người và gợi ý chương tiếp theo.',
    'Có phần trò chơi hóa với cấp độ và huy hiệu, và cấp chứng chỉ khi hoàn thành.',
    'Có phần hộp cát để người học chạy bài tập, cấu hình trong sandbox_configs.',
    'Giao diện là ứng dụng Vite, khi triển khai thì chính API phục vụ bản đã dựng.',
    'Có đường quản trị riêng cho người soạn nội dung.',
    'Có luồng sự kiện và trạng thái riêng trong src/pipeline, tách khỏi phần tuyến.',
  ],
  use: [
    'Một người mới vào công ty học hết khóa nhập môn và nhận chứng chỉ.',
    'Người soạn nội dung xuất bản một bài học mới.',
  ],
  issues: [
    ['Tiến độ ghi trùng khi người học bấm lại', 'Mạng chập chờn làm một lần hoàn thành gửi hai lần.', 'Ghi tiến độ theo kiểu đặt giá trị chứ không cộng dồn, chạy lại vẫn ra cùng kết quả.'],
    ['Nội dung xuất bản nửa chừng', 'Một bài học gồm nhiều phần, xuất bản không trọn vẹn là người học thấy trang hỏng.', 'Dùng bảng lesson_publications làm ranh giới xuất bản, chỉ hiện khi đã trọn bộ.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
