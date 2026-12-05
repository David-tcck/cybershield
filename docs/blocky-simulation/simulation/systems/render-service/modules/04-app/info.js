SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà render-service sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'Việc đáng chú ý nhất ở service này là thứ nó từ chối làm. Nó không nhận mã, không nhận bố cục do mô hình sinh ra. Nó chỉ nhận dữ liệu JSON và nhét vào một bố cục đã có người duyệt. Remotion cũng tự lược bỏ hàm và lớp khỏi tham số đầu vào, và thiết kế dựa vào điều đó.',
  how: [
    'Chỉ dựng các bố cục đã soạn sẵn và đã duyệt, nằm trong src/remotion.',
    'Giai đoạn 1 có đúng một bố cục cứng: blockbrain-product-demo, 8 cảnh, 1080x700, 30 hình mỗi giây, khoảng 37 giây.',
    'Tham số truyền vào chỉ là dữ liệu JSON có kiểu, không bao giờ là mã.',
    'Remotion lược bỏ hàm và lớp khỏi tham số, và cần giữ nguyên tính chất đó.',
    'Có giới hạn dựng riêng trong render-limits.ts và phần bản quyền trong licensing.ts.',
    'Dựng xong thì nộp tệp MP4 lên media-server để phát trong thẻ video.',
    'Giai đoạn 1 là bản thử: dựng đồng bộ. Việc chạy nền qua Redis, giới hạn song song, giới hạn tốc độ, xác thực và đóng gói helm thuộc giai đoạn 2.',
  ],
  use: [
    'Agent tạo một video giới thiệu sản phẩm ngắn rồi phát ngay trong khung chat.',
  ],
  issues: [
    ['Một lần dựng ăn hết CPU của pod', 'Dựng video là việc nặng và kéo dài, khác hẳn một request thường.', 'Giai đoạn 2 chuyển sang việc chạy nền qua Redis với số việc song song có giới hạn. Đồng bộ chỉ hợp với bản thử.'],
    ['Cám dỗ cho phép bố cục động', 'Sẽ có lúc ai đó muốn để mô hình tự sinh bố cục.', 'Đó là chạy mã do mô hình sinh ra, và là ranh giới service này cố tình không bước qua.'],
    ['Video dài làm tràn bộ nhớ', 'Dài hơn là nặng hơn theo cấp số.', 'Giữ khung 10 tới 30 giây như thiết kế, và đặt giới hạn rõ ràng trước khi dựng.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
