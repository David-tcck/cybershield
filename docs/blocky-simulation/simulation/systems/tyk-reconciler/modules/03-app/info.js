SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà tyk-reconciler sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'Đây là controller theo mức, không phải service theo request. Nó liên tục so trạng thái mong muốn với trạng thái thật của cổng rồi sửa phần lệch. Điều đáng chú ý nhất là nó <b>chỉ xóa những định nghĩa do chính nó tạo</b>, nhận ra qua thẻ sở hữu.',
  how: [
    'Phát hiện: informer Kubernetes theo dõi các Service có nhãn tyk.botticelli/expose=true. Gom cụm thay đổi dồn, và cứ 60 giây lại khẳng định lại toàn bộ.',
    'Lấy: gọi /openapi.json của từng Service tìm được qua tên DNS trong cụm.',
    'Chuyển: mỗi spec thành một định nghĩa Tyk Classic, bằng thư viện dùng chung @botticelli/tyk-defs, đúng cùng cách mà CLI sync-tyk-apis.ts nướng blocky-v2.',
    'Đóng thêm hai thứ riêng: thẻ sở hữu managed-by:tyk-reconciler, và bí mật đổi token dạng env:// để cổng tự phân giải khi nạp lại.',
    'So và áp: đẩy cái mới hoặc đã đổi, xóa cái nó sở hữu mà không còn tìm thấy, rồi nạp lại cổng đúng một lần.',
    'So sánh có cổng chặn bằng băm: không có gì đổi thì không đẩy, không xóa, và không nạp lại.',
    'Ảnh cổng chỉ nướng sẵn blocky-v2. Mọi service khác do controller này cấp lúc chạy.',
    'Cổng và controller luôn triển khai thành cặp, không có cụm nào chạy cổng mà không có controller.',
  ],
  use: [
    'Một lập trình viên đổi API của service mình, OpenAPI đổi theo, và tuyến ở cổng tự cập nhật ở lần đồng bộ sau.',
    'Một service mới gắn nhãn phơi bày và xuất hiện ở cổng mà không ai sửa tệp trung tâm.',
  ],
  issues: [
    ['Nạp lại cổng quá thường xuyên', 'Mỗi lần nạp lại là dựng lại bộ định tuyến và khởi động lại JSVM.', 'Đã có cổng chặn bằng băm: không đổi thì không nạp lại, nên không có cú nạp mỗi 60 giây.'],
    ['Xóa nhầm định nghĩa của người khác', 'Cổng còn giữ định nghĩa nướng sẵn và định nghĩa đặt tay.', 'Chỉ xóa cái mang thẻ managed-by:tyk-reconciler. blocky-v2 và mọi thứ đặt ngoài luồng không bao giờ bị đụng tới.'],
    ['OpenAPI của một service hỏng', 'Spec sai làm sinh ra định nghĩa sai rồi đẩy lên cổng.', 'Kiểm tra spec trước khi chuyển, và bỏ qua service đó thay vì đẩy một định nghĩa hỏng.'],
    ['Một bản sao duy nhất', 'Chạy một bản sao nên nó chết là cổng đứng yên ở trạng thái cũ.', 'Cổng vẫn phục vụ bằng định nghĩa cũ, nên đây là suy giảm chứ không phải ngừng. Nhưng API mới sẽ không xuất hiện cho tới khi nó sống lại.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
