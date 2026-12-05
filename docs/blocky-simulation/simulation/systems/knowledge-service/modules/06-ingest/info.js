SHORT.ingest = 'Đường ống';
INFO.ingest = {
  title: 'Đường ống nạp tài liệu: 11 chặng bền trên Restate',
  tag: 'Nạp tài liệu',
  role: 'Nơi một tệp biến thành thứ agent tra được. Mười một chặng, mỗi chặng là một hàm thuần trong <code>src/restate/steps/</code>, và chỉ bộ quản lý workflow biết thứ tự. Restate làm cho từng chặng bền, nên hỏng ở chặng bảy thì chạy lại từ chặng bảy chứ không phải từ đầu.',
  how: [
    'Chặng 1 kiểm băm: so ETag của media service với băm đã lưu, giống thì bỏ qua cả tệp.',
    'Chặng 2 định tuyến định dạng, chặng 3 bóc tệp thành chữ, bảng và ảnh.',
    'Chặng 4 cắt đoạn có phần chồng nhau, ảnh đi qua mà không cắt.',
    'Chặng 5 đọc chữ trong ảnh và chú thích ảnh bằng mô hình thị giác.',
    'Chặng 6 bỏ đoạn gần trùng bằng MinHash LSH, chặng 7 sinh tóm tắt, thẻ và bộ ba tri thức.',
    'Chặng 8 tạo vector, chặng 9 ghi khối vào pgvector trong một lần, chặng 10 và 11 tóm tắt lại ở mức tài liệu và mức thư mục.',
    'Một tài liệu đang chạy mà 30 phút không nhích chặng nào sẽ bị chó canh quét khỏi hàng đợi, nên việc kẹt không giữ chỗ mãi.',
  ],
  use: [
    'Tải một bộ tài liệu lên rồi chờ chúng tra được.',
    'Tải lại đúng tệp cũ, chặng kiểm băm bỏ qua và không tốn gì.',
    'Nạp một tệp nén, chặng định tuyến tách nó ra thành các tệp con.',
  ],
  issues: [
    ['Một chặng hỏng làm mất cả lần nạp', 'Nạp tài liệu là việc dài nhiều bước, hỏng giữa chừng thì không biết chạy lại từ đâu.', 'Restate giữ trạng thái từng chặng, nên chạy lại đúng chặng hỏng. Mỗi chặng phải là hàm thuần để chạy lại cho cùng kết quả.'],
    ['Lời chờ không có trần làm kẹt chặng', 'Chờ lấy một kết nối từ pool mặc định là chờ mãi, và trần thời gian câu truy vấn không che được việc đó.', 'Đặt trần cho chính việc chờ kết nối, và trần riêng cho mỗi lời gọi media service. Đây là bài học PDEV-7939 ghi ngay trong README của service.'],
    ['Tệp rất lớn làm cạn bộ nhớ', 'Đường tải lên nhiều phần đi vòng qua giới hạn 100 MB của Cloudflare, nên tệp rất lớn vào được tới đây.', 'Giữ lại các giới hạn phiên bản 1 đã đặt: loại tệp cho phép, trần dung lượng theo vai trò, trần riêng cho âm thanh và video.'],
  ],
  stack: 'Restate cho tính bền, các chặng là hàm thuần trong src/restate/steps/, bộ quản lý ở src/restate/knowledge-base-manager.ts. Cổng xử lý Restate là 9081 khi chạy máy cá nhân.',
  live: (r) => `${fmt(r.ingest)} chặng nạp/giây đang chạy`,
};
