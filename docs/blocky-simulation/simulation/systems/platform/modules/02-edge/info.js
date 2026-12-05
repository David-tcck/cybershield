SHORT.edge = 'Biên';
INFO.edge = {
  title: 'Biên: Cloudflare, Ingress, Tyk gateway',
  tag: 'Biên mạng',
  role: 'Cửa vào duy nhất của cụm. Cloudflare đứng ngoài cùng, Ingress controller đưa lưu lượng vào trong cụm, rồi Tyk OSS gateway định tuyến từng đường dẫn tới đúng service và áp quota. tyk-reconciler giữ cho định nghĩa API trong Tyk luôn khớp với OpenAPI sống của từng service.',
  how: [
    'Cloudflare chặn lưu lượng rác và áp giới hạn tốc độ trước khi chạm vào cụm.',
    'Cloudflare giới hạn kích thước một request khoảng 100 MB, nên tệp lớn phải đi đường tải lên nhiều phần.',
    'Tyk OSS gateway nhận mọi đường dẫn và chuyển tiếp tới service tương ứng bên trong cụm.',
    'tyk-reconciler đọc OpenAPI sống của từng service rồi cập nhật định nghĩa API trong Tyk, không cần triển khai lại gateway.',
    'Quota theo tenant được áp ở đây, trước khi request tiêu tốn tài nguyên của service.',
  ],
  use: [
    'Chặn một đợt lưu lượng bất thường trước khi nó vào tới service.',
    'Thêm một service mới vào gateway mà không phải sửa tay một tệp đặc tả trung tâm.',
    'Áp quota cho một tenant đang gọi quá nhiều.',
  ],
  issues: [
    ['Giới hạn 100 MB của Cloudflare', 'Một request tải tệp lớn bị chặn ở biên, không bao giờ tới service.', 'Dùng đường tải lên nhiều phần. Lưu ý quy tắc prior-art trong repo: giới hạn này từng là thứ duy nhất chặn việc tải nguyên tệp rất lớn xuống bộ nhớ, nên khi đi vòng qua nó phải đặt giới hạn mới ở chỗ khác.'],
    ['Định nghĩa API trong Tyk lệch với service', 'Service đổi đường dẫn nhưng gateway chưa cập nhật, nên trả về 404 dù mã nguồn đã đúng.', 'Chạy đồng bộ Tyk sau mỗi lần đổi cấu hình gateway. Repo có skill tyk-sync cho việc này.'],
    ['Service mới chưa được khai báo ở gateway', 'Đường dẫn của service mới chưa có trong Tyk nên không ai gọi được.', 'Thêm đặc tả và cấu hình môi trường cho service rồi đồng bộ lại, theo skill tyk-add-service.'],
  ],
  stack: 'Cloudflare, Kubernetes Ingress, Tyk OSS gateway (không dùng bản thương mại), tyk-reconciler viết bằng TypeScript chạy một bản sao duy nhất trong namespace tyk.',
  live: (r) => `${fmt(r.blocked)}/giây bị chặn ở biên`,
};
