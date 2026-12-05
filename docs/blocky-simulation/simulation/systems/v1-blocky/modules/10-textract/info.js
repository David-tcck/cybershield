// Nội dung giải thích khi bấm vào module "textract".
SHORT.textract = 'textract';
INFO.textract = {
  title: 'textract: nạp tài liệu, chạy ngoài đường đi của request', tag: 'Đang chạy · bất đồng bộ · có chia lượt theo tenant',
  role: 'Khi người dùng tải một tài liệu lên, việc bóc chữ, cắt đoạn và tạo vector không chạy trong request đó. blocky đẩy file lên kho đối tượng, trả lời ngay, rồi xếp một công việc vào hàng đợi. Worker textract xử lý dần. Nhờ vậy một file nặng không làm treo giao diện, nhưng đổi lại tài liệu chưa hỏi được ngay.',
  how: [
    'Mỗi loại việc một hàng đợi riêng trên Redis: bóc chữ, quét prompt injection, tạo vector, nạp lại vector, đồng bộ OneNote.',
    'Công việc không vào thẳng hàng chạy. Mỗi tenant có hàng chờ riêng, và một bộ chia lượt rút từ các hàng chờ đó sang hàng chạy.',
    'Bộ chia lượt xoay vòng qua những tenant đang có việc, và chỉ thả tối đa một số công việc nhất định mỗi lượt. Đó là trần số việc chạy cùng lúc.',
    'Có chế độ chia theo gói thuê bao: premium, pro, standard, mỗi gói được một phần của trần đó, phần thừa chia lại cho gói còn việc. Chế độ này chỉ bật khi có tenant được gán gói.',
    'Danh sách tenant của từng gói nằm trong Redis, do hệ thống tính tiền ghi vào. textract chỉ đọc.',
    'Worker bóc chữ, OCR khi trang là ảnh, cắt đoạn, rồi gọi model tạo vector qua LiteLLM theo lô.',
    'Kết quả ghi vào hai nơi: phần chữ vào database Mongo của tenant, vector vào schema Postgres của tenant.',
    'Âm thanh và video được cắt thành từng đoạn ngắn rồi mới chuyển thành chữ.',
    'Công việc phải tự mang tên database của tenant, vì nó không có ngữ cảnh request nào.',
    'Trạng thái tài liệu chạy qua bốn mức: PENDING, RUNNING, PROCESSED, EMBEDDING.',
    'Hai bộ theo dõi chạy kèm: một bộ nhặt công việc rơi vào hàng đợi chết, một bộ nhặt công việc treo quá lâu.',
  ],
  use: [
    'Nạp một tập tài liệu nội bộ vào knowledge base.',
    'Chuyển một file ghi âm cuộc họp thành văn bản tìm kiếm được.',
    'Nạp lại toàn bộ một knowledge base sau khi đổi mô hình tạo vector.',
  ],
  issues: [
    ['Một file quá lớn làm chết worker', 'Worker tải cả file vào bộ nhớ trước khi xử lý.', 'Đặt trần kích thước ngay ở trình duyệt và ở biên API, xử lý theo luồng thay vì tải hết vào bộ nhớ. Một sự cố thật đã xảy ra đúng vì một giới hạn bị đi vòng.'],
    ['Tenant chưa được gán gói đều rơi vào standard', 'Bộ chia lượt coi tenant không nằm trong tập nào là standard.', 'Nếu phần lớn tenant chưa gán gói thì chế độ chia theo gói gần như không có tác dụng. Kiểm tra số tenant trong từng tập trước khi tin vào nó.'],
    ['Hệ thống tính tiền và bộ chia lượt lệch nhau', 'Danh sách gói nằm trong Redis, do một hệ thống khác ghi.', 'Mất dữ liệu Redis là mọi tenant tụt về standard mà không báo gì. Coi tập gói là dữ liệu cần dựng lại được.'],
    ['Công việc không biết mình thuộc tenant nào', 'Không có ngữ cảnh request để tra.', 'Ghi tên database thẳng vào dữ liệu công việc lúc tạo, và lớp truy cập đọc từ đó.'],
    ['Người dùng không biết tài liệu đã sẵn sàng chưa', 'Xử lý bất đồng bộ nên không có phản hồi tức thì.', 'Có API tra trạng thái tài liệu, và hiện rõ trạng thái đang xử lý trên giao diện.'],
    ['Đã tải lên nhưng hỏi không ra', 'Trạng thái mới tới PROCESSED, chưa xong bước tạo vector.', 'Phân biệt rõ hai mốc trên giao diện: đã nhận file, và đã tìm kiếm được.'],
  ],
  stack: 'Python, dramatiq trên Redis, bộ chia lượt viết bằng Lua chạy trong Redis, kho đối tượng S3, tạo vector qua LiteLLM',
  live: (r) => `${nf.format(P.uploads)} tài liệu mỗi phút đang vào hàng đợi, tức khoảng ${r.ingest.toFixed(2)} công việc mỗi giây. Chạy ngoài đường đi của request nên không ảnh hưởng độ trễ chat.`,
};
