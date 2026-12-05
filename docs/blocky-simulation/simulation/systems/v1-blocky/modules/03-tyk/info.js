// Nội dung giải thích khi bấm vào module "tyk".
SHORT.tyk = 'Tyk';
INFO.tyk = {
  title: 'Tyk: API gateway', tag: 'Đang chạy · nơi đặt quota theo tenant',
  role: 'Tyk đứng giữa ingress và các service. Nó biết từng API là của service nào, nên đây là chỗ duy nhất trong đường đi có thể đặt giới hạn theo tenant thay vì theo địa chỉ IP. Trong mô phỏng này, bật quota là cách chữa đúng bệnh cho tình huống một tenant ồn ào.',
  how: [
    'Định nghĩa API được đồng bộ từ file đặc tả trong repo, không sửa tay trên giao diện.',
    'Mỗi service backend là một API trong kho của Tyk, kèm đường dẫn và chính sách riêng.',
    'Quota và giới hạn tốc độ đặt được theo khóa, nên tính được theo từng tenant.',
    'Tyk biết tenant qua token, không qua địa chỉ nguồn, nên không chặn nhầm cả văn phòng.',
    'Thêm service mới phải đăng ký ở cả Tyk lẫn bản đồ định tuyến của local gateway, nếu không nó vô hình.',
    'Khi quota tắt, Tyk chỉ định tuyến chứ không bảo vệ gì.',
  ],
  use: [
    'Đặt trần cho một tenant đang gây tải mà không ảnh hưởng tenant khác.',
    'Thêm một service mới vào cổng vào chung.',
    'Tạm khóa một API đang có sự cố mà không phải deploy lại service.',
  ],
  issues: [
    ['Service mới không ai gọi được vì quên đăng ký', 'Tyk chỉ định tuyến những API có trong kho.', 'Đăng ký ở Tyk và ở bản đồ local gateway trong cùng một lần thay đổi.'],
    ['Quota tắt nên một tenant làm chậm mọi tenant', 'Không ai đặt quota vì mặc định không có.', 'Bật quota theo tenant. Đây là lớp duy nhất phân biệt được tenant trước khi request chạm vào pod.'],
    ['Quota đặt quá chặt làm tenant lớn bị 429 oan', 'Một con số áp cho mọi tenant bất kể quy mô.', 'Đặt quota theo gói dịch vụ của tenant, không dùng một con số chung.'],
    ['Sửa tay trên giao diện Tyk rồi bị ghi đè', 'Đồng bộ từ repo sẽ ghi đè mọi thay đổi thủ công.', 'Luôn sửa trong file đặc tả rồi chạy đồng bộ.'],
  ],
  stack: 'Tyk Gateway, định nghĩa API đồng bộ từ repo, tyk-reconciler',
  live: (r) => P.quota > 0 ? `Quota đang bật: ${nf.format(P.quota)} request/giây cho mỗi tenant.${r.quotaHit > 1 ? ` Đang chặn ${fmt(r.quotaHit)}/giây của tenant vượt mức.` : ''}` : 'Quota đang tắt. Tyk chỉ định tuyến, không giới hạn gì theo tenant.',
};
