SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà reporting sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'reporting biến số liệu thô thành thứ người đọc được: mức dùng theo bot, theo sản phẩm, theo tenant, cùng bản xuất để tải về. Việc tốn công nhất của nó không phải tính toán mà là làm giàu dữ liệu: ghép mã với tên thật, và phần lớn tên đó vẫn nằm ở blocky.',
  how: [
    'Tổng hợp mức dùng theo bot, theo sản phẩm và theo tenant.',
    'Làm giàu bằng tên thật: tên người dùng và email, tên knowledge base, chi tiết agent, siêu dữ liệu bot.',
    'Bốn bộ phân giải làm giàu này vẫn gọi blocky, nên mất blocky là báo cáo chỉ còn mã.',
    'Giữ chỉ mục bot theo tenant để quy một bot về đúng tổ chức.',
    'Có đường xuất báo cáo để tải về.',
    'Có sổ sản phẩm cho nhân viên, với sự kiện khi một sản phẩm được ghi, gỡ hoặc bị từ chối.',
    'Phần gấp bot và phần mức dùng knowledge base đã cắt khỏi blocky, hai chỗ đó nay đọc dữ liệu của chính reporting.',
  ],
  use: [
    'Xem bảng điều khiển tiêu dùng của một tổ chức trong một tháng.',
    'Xuất báo cáo mức dùng ra tệp để gửi cho bộ phận tài chính.',
    'Xem bot nào đang tiêu nhiều nhất.',
  ],
  issues: [
    ['Báo cáo chỉ còn mã, mất hết tên', 'Bốn bộ phân giải làm giàu gọi blocky, blocky không với tới được là mọi cột tên và email trống.', 'Dựng nguồn tên riêng cho phiên bản 2 rồi chuyển từng bộ phân giải một. Quy tắc atrio-v1-safety liệt kê đích danh bốn bộ này.'],
    ['Truy vấn tổng hợp rất nặng', 'Báo cáo quét nhiều hàng hơn một lời gọi API thường rất nhiều.', 'Dựng sẵn bảng tổng hợp theo chu kỳ, đừng tính lại từ dữ liệu thô mỗi lần mở bảng điều khiển.'],
    ['Số của reporting lệch số của analytics', 'Hai service cùng nói về mức dùng nhưng tính theo cách khác nhau.', 'Nói rõ mỗi con số nghĩa là gì và lấy từ đâu, và dùng chung một định nghĩa cho đơn vị đo.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
