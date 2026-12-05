SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà workflows sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'workflows giữ định nghĩa đồ thị và chạy nó. Một workflow là các nút nối bằng cạnh, mỗi nút là một việc: tra tri thức, gọi agent, gọi API, chạy mã, hoặc dừng chờ người phê duyệt. Restate làm cho một lần chạy bền, nên hỏng giữa chừng thì chạy tiếp đúng chỗ chứ không chạy lại từ đầu.',
  how: [
    'Lưu đồ thị dưới dạng nút và cạnh, cùng bố cục để vẽ lại trên canvas.',
    'Một lần chạy đi qua các nút theo cạnh, trạng thái từng bước lưu lại được.',
    'Nút phê duyệt dừng lần chạy cho tới khi có người bấm đồng ý.',
    'Biến và bí mật của workflow lưu riêng, bí mật không bao giờ trả về nguyên giá trị.',
    'Phân quyền theo người dùng và theo nhóm, hỏi OpenFGA, và có tác vụ quét lại quyền định kỳ.',
    'Có webhook báo xong, gọi về hệ thống của khách hàng khi một lần chạy kết thúc.',
    'Có điểm cuối doctor để chẩn đoán một workflow bị hỏng cấu hình.',
  ],
  use: [
    'Chạy định kỳ một việc tổng hợp rồi gửi kết quả đi.',
    'Bắt một bước nhạy cảm phải có người phê duyệt trước khi đi tiếp.',
    'Nối một sự kiện từ hệ thống khách hàng vào một chuỗi xử lý.',
  ],
  issues: [
    ['Một lần chạy kẹt ở bước phê duyệt', 'Không ai bấm đồng ý nên lần chạy treo vô hạn và giữ tài nguyên.', 'Đặt hạn cho bước phê duyệt và báo cho người có quyền, hết hạn thì kết thúc với trạng thái rõ ràng.'],
    ['Bí mật lọt vào log', 'Biến và bí mật đi qua nhiều bước, in ra log là rò.', 'Che bí mật ở lớp ghi log và không bao giờ ghi nguyên giá trị biến.'],
    ['Quyền cũ còn sót sau khi đổi nhóm', 'Quan hệ quyền lưu ở OpenFGA, đổi nhóm mà không dọn thì quyền cũ còn.', 'Có tác vụ quét lại quyền, và nghe sự kiện gỡ thành viên từ access.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
