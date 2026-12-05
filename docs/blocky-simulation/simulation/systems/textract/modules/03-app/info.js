SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà textract sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'textract là chỗ một tệp biến thành chữ có thể tìm kiếm được. Phần khó không nằm ở việc đọc tệp mà ở chỗ mỗi định dạng hỏng một kiểu, và PDF thì hỏng theo nhiều kiểu nhất, nên PDF có bộ đọc riêng giữ được bố cục.',
  how: [
    'PDF đi qua LayoutPreservingPyMuPDFLoader tự viết, dùng PyMuPDF và OCRMyPDF khi trang là ảnh.',
    'JSON, CSV, văn bản thuần, email eml và msg, Word, PowerPoint và Markdown dùng bộ đọc của Langchain.',
    'CSV tự dò bảng mã bằng chardet và tự dò dấu phân cách bằng csv-sniffer.',
    'Việc nặng chạy nền qua dramatiq với Redis làm môi giới, không chặn request.',
    'Chuyển giọng nói thành chữ cắt theo đoạn 10 phút, nên tệp dài không làm tràn bộ nhớ.',
    'Có phần thu thập trang web, phần OneNote, phần nhúng vector và phần đo độ tươi của dữ liệu.',
    'Kết quả ghi vào collection documents-text-data trong MongoDB của blocky, và mastra-operators đọc chính chỗ đó.',
  ],
  use: [
    'Một người nạp PDF vào Knowledge Bot và hỏi về nội dung bên trong.',
    'Một bản ghi âm dài được chuyển thành chữ theo từng đoạn.',
  ],
  issues: [
    ['Tệp rất lớn làm chết tiến trình', 'Tải cả tệp vào bộ nhớ rồi xử lý là cách dễ nhất và cũng là cách vỡ nhanh nhất.', 'Đây đúng là bài học ở quy tắc prior-art-guard-rails: một tệp MOV 2,17 GiB từng làm chết mọi bản sao media-server. Giữ giới hạn kích thước ở biên.'],
    ['PDF quét ảnh phải OCR rất chậm', 'OCR tốn CPU gấp nhiều lần việc đọc chữ sẵn có.', 'Chạy nền và cho người dùng biết đang xử lý, đừng để request chờ.'],
    ['Phụ thuộc Mongo của blocky', 'Kết quả ghi vào cơ sở dữ liệu của một service đã ngừng phát triển.', 'mastra-operators đọc chính chỗ đó, nên hai bên phải chuyển cùng nhau. Quy tắc atrio-v1-safety ghi rõ ràng buộc này.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
