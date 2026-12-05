// Nội dung giải thích khi bấm vào module "blocky".
SHORT.blocky = 'Pod blocky';
INFO.blocky = {
  title: 'blocky: monolith FastAPI, dùng chung cho mọi tenant', tag: 'Đang chạy · đã deprecated',
  role: 'Đây là trung tâm của v1: một ứng dụng Python làm gần như mọi việc, từ chat, knowledge base, quyền, nhóm, ghi chú tới xuất báo cáo. Mọi tenant trên cụm dùng chung đúng tập pod này. Nó đang được rút ruột dần sang các service riêng, nhưng phần lớn domain vẫn ở trạng thái chạy song song chứ chưa cắt hẳn.',
  how: [
    'FastAPI chạy nhiều worker trong mỗi pod, mỗi pod là một bản sao đầy đủ của toàn bộ ứng dụng.',
    'Không có pod nào thuộc riêng một tenant: request của mọi tenant rơi vào cùng một hàng chờ.',
    'Ngữ cảnh tenant đã được gắn từ khối trước, nên mỗi truy vấn biết mở database nào.',
    'Một phần request trả được từ bộ nhớ tạm trong pod, không cần xuống database.',
    'Khi số request vượt sức xử lý, phần dư phải chờ, và chờ quá lâu thì hỏng.',
    'Tự co giãn thêm pod là cách duy nhất tăng sức chứa, vì không tách riêng được phần nặng.',
    'Vì là monolith, không scale riêng được chat hay knowledge base, phải nhân cả khối.',
    'Một câu hỏi vào knowledge base không phải một lệnh gọi model. Chuỗi xử lý chạy bảy bước: lấy lịch sử, viết lại câu hỏi bằng model, tìm song song nhiều cách, gộp, xếp hạng lại, dựng prompt, rồi mới sinh câu trả lời.',
    'Bước xếp hạng lại chạy bằng FlashRank ngay trong pod, không gọi model. Nó tốn CPU của pod chứ không tốn tiền LLM.',
    'Câu trả lời đi ra theo SSE, nên pod giữ kết nối mở suốt thời gian model sinh chữ.',
  ],
  use: [
    'Trả lời một câu hỏi chat có trích dẫn nguồn.',
    'Liệt kê tài liệu trong một knowledge base.',
    'Kiểm tra quyền trước khi cho tải một file.',
  ],
  issues: [
    ['Một tenant nặng tải làm chậm mọi tenant', 'Pod dùng chung, không có hàng chờ riêng cho từng tenant.', 'Đặt quota theo tenant ở Tyk. Về lâu dài, tách phần nặng ra service riêng để scale độc lập.'],
    ['Scale không chọn lọc được', 'Monolith nên thêm pod là thêm cả khối, kể cả phần không bận.', 'Đây là một trong những lý do chính của việc tách service. Trong lúc chờ, tự co giãn theo mức sử dụng.'],
    ['Một lệnh gọi chậm làm nghẽn cả worker', 'Lệnh gọi đồng bộ nằm trong hàm bất đồng bộ sẽ khóa vòng lặp sự kiện.', 'Để lệnh gọi chặn vào threadpool, hoặc viết hẳn bất đồng bộ. Đây là lỗi hay gặp nhất trong FastAPI.'],
    ['Một câu hỏi giữ worker rất lâu', 'Luồng SSE mở suốt lúc model sinh chữ, và trước đó còn hai lần gọi model nữa.', 'Sức chứa tính theo số câu hỏi đang chạy, không theo số request mỗi giây. Một pod chịu ít câu hỏi chat hơn nhiều so với request đọc thường.'],
    ['Xếp hạng lại ăn CPU của pod', 'FlashRank chạy tại chỗ trong tiến trình Python.', 'Nhìn vào CPU của pod khi chat chậm, đừng chỉ nhìn LiteLLM và database.'],
    ['Khởi động lại pod làm mất bộ nhớ tạm', 'Bộ nhớ tạm nằm trong tiến trình.', 'Chấp nhận, hoặc chuyển phần quan trọng sang Redis dùng chung.'],
    ['Thêm tính năng mới vào đây làm nợ kỹ thuật dày thêm', 'blocky là nơi dễ thêm nhất vì nó đã làm sẵn mọi thứ.', 'Quy tắc của repo: không thêm tính năng mới vào blocky, chỉ sửa lỗi nghiêm trọng. Việc mới thuộc về service riêng của domain đó.'],
  ],
  stack: 'Python 3.11, FastAPI, LangChain, chạy nhiều bản sao trong Kubernetes',
  live: (r) => `${r.pods} pod × ${P.workers} worker ≈ ${fmt(r.cap)} request/giây. Đang dùng ${Math.round((r.util || 0) * 100)}% sức chứa.${r.overflow > 1 ? ` Quá tải, hỏng ${fmt(r.overflow)}/giây.` : ''}`,
};
