SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà files sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'files giữ tệp và trả lời đúng một câu hỏi: đọc tệp này có an toàn không. Nó không bóc chữ, không cắt đoạn, không lập chỉ mục. Việc đó thuộc về knowledge-service. Nó cũng không quyết ai được đọc, việc đó thuộc về media-server và OpenFGA.',
  how: [
    'Nhận tệp, lưu vào kho đối tượng, giữ siêu dữ liệu trong Postgres.',
    'Kiểm tệp nén bằng archive-guard, vì tệp nén là chỗ hay giấu thứ độc hại.',
    'Trả lời câu hỏi tệp này có an toàn để đọc không, chứ không nói nội dung là gì.',
    'Không bóc chữ, không cắt đoạn, không lập chỉ mục, đó là việc của knowledge-service.',
    'Không quyết ai được đọc, đó là việc của media-server và OpenFGA.',
    'Theo kiến trúc bounded context đóng, có một API và một worker riêng.',
  ],
  use: [
    'Người dùng tải một tệp lên trước khi nạp vào knowledge base.',
    'Kiểm một tệp nén trước khi mở nó ra.',
    'Lấy lại siêu dữ liệu của một tệp đã lưu.',
  ],
  issues: [
    ['Tệp nén lồng nhau làm nổ bộ nhớ', 'Một tệp nén nhỏ có thể bung ra rất lớn, hoặc lồng nhau nhiều tầng.', 'Dùng archive-guard, đặt trần cho kích thước sau khi bung và cho số tầng lồng.'],
    ['Phạm vi service bị nới ra', 'Rất dễ thêm một chút diễn giải nội dung vào đây vì tệp đã nằm sẵn ở đó.', 'Giữ đúng một câu phạm vi. README của service nói rõ việc gì ngoài câu đó đều có thể bị từ chối trong review.'],
    ['Tệp lưu rồi nhưng siêu dữ liệu chưa ghi', 'Ghi kho đối tượng và ghi database là hai việc, hỏng giữa chừng để lại tệp mồ côi.', 'Ghi siêu dữ liệu trước ở trạng thái tạm, rồi xác nhận sau khi tệp vào kho, và có tác vụ dọn tệp mồ côi.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
