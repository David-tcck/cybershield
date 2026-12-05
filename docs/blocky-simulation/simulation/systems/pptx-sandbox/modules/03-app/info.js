SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà pptx-sandbox sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'Lý do tồn tại của ảnh này rất cụ thể: việc nặng của agent trình chiếu, tức giải nén, sửa OOXML và dựng bằng LibreOffice, trước đây chạy ngay trong pod của Mastra. Một bản trình chiếu lớn làm tràn bộ nhớ pod đó cho mọi người dùng. Ảnh này chuyển việc nặng ra một hộp cát riêng cho từng cuộc hội thoại.',
  how: [
    'Mang sẵn LibreOffice để dựng, poppler để rã thành ảnh, và python-pptx để sửa.',
    'Mang bộ phông Noto gồm cả chữ Á Đông, cùng Carlito và Caladea thay thế Calibri và Cambria theo đúng kích thước chữ.',
    'Có bộ kỹ năng pptx nướng sẵn ở /opt/skills/pptx, và bộ html-slides ở /opt/skills/html-slides cho bản trình chiếu nhanh không cần mẫu.',
    'Agent chép một bộ ra /mnt/skills/<slug> rồi chạy script của chính nó bên trong.',
    'Bộ kỹ năng còn mang scripts/template_fill_pptx, tức đường ống theo kế hoạch cho chế độ bố cục cố định.',
    'Chế độ đó nhân bản chính các trang của mẫu khách hàng rồi vá chữ, ô bảng và dữ liệu biểu đồ trong OOXML, nên bản trình chiếu giữ nguyên trang chủ, chủ đề, ghi chú và hiệu ứng.',
    'Đường ống đó chỉ dùng thư viện chuẩn cộng lxml, nên không thêm phụ thuộc nào vào ảnh.',
    'Hộp cát tự chuyển tệp bằng URL ký sẵn, nên Mastra không bao giờ cầm byte của bản trình chiếu.',
    'Cách ly gồm gVisor, không chạy root, bỏ bớt quyền và chính sách mạng, đặt ở phần khai pod chứ không trong ảnh.',
    'Lệnh CMD của ảnh chỉ là nằm im, vì pod hộp cát ghi đè bằng lệnh của chính nó.',
  ],
  use: [
    'Agent dựng một bản trình chiếu theo mẫu của khách và giữ nguyên chủ đề của mẫu.',
    'Agent dựng nhanh một bản trình chiếu dạng một tệp html.',
  ],
  issues: [
    ['Một bản trình chiếu lớn làm tràn bộ nhớ', 'Đây chính là sự cố đã xảy ra khi việc nặng chạy trong pod của Mastra.', 'Chuyển vào hộp cát riêng cho từng cuộc hội thoại, nên một người không làm hỏng của người khác.'],
    ['Byte tài liệu đi qua quá nhiều chặng', 'Mỗi chặng cầm tệp là một chỗ có thể rò và một chỗ tốn bộ nhớ.', 'Hộp cát tự tải lên và tải về bằng URL ký sẵn. Mastra chỉ điều khiển, không cầm tệp.'],
    ['Phông thiếu làm bản trình chiếu lệch', 'Mẫu của khách thường dùng Calibri và Cambria.', 'Ảnh mang Carlito và Caladea làm bản thay thế đúng kích thước chữ, nên bố cục không xô lệch.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
