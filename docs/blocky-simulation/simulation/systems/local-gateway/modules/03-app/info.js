SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà local-gateway sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'Ý tưởng của nó rất gọn: một địa chỉ duy nhất là localhost:9080, và với mỗi tiền tố nó tự quyết định gửi đi đâu. Cổng ở máy đang mở thì gửi vào máy, không thì gửi lên bản dev đã triển khai. Lập trình viên chỉ chạy những service mình đang sửa.',
  how: [
    'Tự sinh ra khi một service chạy lệnh dev, qua tools/scripts/with-local-gateway.sh.',
    'Định tuyến localhost:9080/<tiền tố> sang localhost:<cổng> khi cổng đó đang mở.',
    'Nếu cổng không mở thì chuyển sang URL dev đã triển khai.',
    'Tự tắt khi tiến trình dev cuối cùng thoát.',
    'Hỗ trợ cả WebSocket, không chỉ HTTP.',
    'Có kiểm tra sống và trang trạng thái để thấy tuyến nào đang đi đâu.',
    'Một service chưa đăng ký trong routes.ts là vô hình với cơ chế này, và bên gọi nó lại phải sửa Infisical riêng cho từng người.',
  ],
  use: [
    'Sửa một service duy nhất mà vẫn chat được qua cả nền tảng.',
    'Thử một thay đổi ở máy trong lúc phần còn lại dùng bản dev.',
  ],
  issues: [
    ['Quên đăng ký service mới', 'Service không có trong routes.ts thì không ai trỏ tới nó được qua cổng này.', 'Thêm RouteConfig cùng lúc với việc đăng ký ở cổng Tyk, như quy tắc local-gateway yêu cầu.'],
    ['URL dev dự phòng sai', 'Chỉ lộ ra khi service đó không chạy ở máy, nên rất khó thấy.', 'Tự xác nhận tên miền dev công khai, đừng chép từ cấu hình Tyk cục bộ.'],
    ['Khác với bản triển khai', 'Đây là cổng chỉ có ở máy, còn bản triển khai dùng Tyk.', 'Giữ hai bảng tuyến khớp nhau. Hai cổng có danh sách service khác nhau là một cái bẫy khi gỡ lỗi.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
