SHORT.automation = 'Tự động';
INFO.automation = {
  title: 'Tự động hóa: workflows và sandboxes',
  tag: 'Tự động hóa',
  role: 'Chạy việc nhiều bước mà không cần người ngồi chờ. workflows giữ đồ thị các bước, quyền chạy, biến và bí mật, còn sandboxes cấp môi trường cách ly để chạy mã hoặc một bước của workflow.',
  how: [
    'Một workflow là đồ thị gồm các nút và cạnh, lưu trong Postgres cùng với quyền và biến.',
    'workflows dùng Restate để một lần chạy là bền, hỏng giữa chừng vẫn chạy tiếp đúng chỗ.',
    'sandboxes cấp một pod gVisor cho mỗi người dùng, dựng theo yêu cầu rồi dọn khi nhàn rỗi hoặc quá hạn.',
    'Bên cạnh đó có sandbox ngắn hạn cho một bước của workflow, chỉ dành cho máy gọi máy.',
    'Có nút phê duyệt, nên một bước có thể dừng chờ người bấm đồng ý.',
    'workflows gọi OpenFGA để biết ai được chạy và sửa workflow nào.',
  ],
  use: [
    'Chạy định kỳ một việc tổng hợp rồi gửi kết quả đi.',
    'Để agent chạy mã trong môi trường cách ly thay vì trong chính service.',
    'Bắt một bước nhạy cảm phải có người phê duyệt.',
  ],
  issues: [
    ['Sandbox bị bỏ quên vẫn chiếm tài nguyên', 'Pod dựng theo yêu cầu nhưng người dùng rời đi mà không ai dọn.', 'Quét theo nhàn rỗi, theo kẹt và theo hạn lưu, đúng như thiết kế của service.'],
    ['Một lần chạy kẹt ở bước phê duyệt', 'Không ai bấm đồng ý nên lần chạy treo vô hạn và giữ tài nguyên.', 'Đặt hạn cho bước phê duyệt và báo cho người có quyền, hết hạn thì kết thúc có trạng thái rõ ràng.'],
    ['Bí mật của workflow lọt vào log', 'Biến và bí mật đi qua nhiều bước, in ra log là rò.', 'Che bí mật ở lớp ghi log và không bao giờ ghi nguyên giá trị biến.'],
  ],
  stack: 'workflows là Hono trên Bun với Drizzle, Postgres, Restate và OpenFGA, cổng 4083. sandboxes cấp pod gVisor, cổng 4091, ảnh chạy nằm ở sandbox-daemon.',
  live: (r) => `${fmt(r.auto)} bước tự động/giây`,
};
