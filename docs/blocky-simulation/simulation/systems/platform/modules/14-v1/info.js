SHORT.v1 = 'Phiên bản 1';
INFO.v1 = {
  title: 'Phiên bản 1: blocky, textract, v1-frontend',
  tag: 'Hệ thống cũ',
  role: 'Nền tảng cũ, vẫn đang phục vụ khách hàng thật. blocky là backend một khối viết bằng FastAPI, textract nạp tài liệu, v1-frontend là giao diện Next.js. blocky đã bị đánh dấu ngừng phát triển, chỉ nhận sửa lỗi nghiêm trọng, nhưng chưa thể tắt vì nhiều service của phiên bản 2 còn phụ thuộc vào nó.',
  how: [
    'blocky là một khối FastAPI dùng chung cho mọi tenant, dữ liệu tách riêng theo database và schema.',
    'textract bóc chữ, cắt đoạn và tạo vector cho phiên bản 1, chạy bất đồng bộ qua Redis.',
    'mastra-operators vẫn đọc collection documents-text-data trong MongoDB của blocky.',
    'integrations vẫn dùng MongoDB theo tenant của blocky cho đường SCIM.',
    'analytics-service và reporting vẫn gọi blocky để lấy tên người dùng, tên bot và miền của tenant.',
    'media-server vẫn nhờ blocky nội soi khóa API dạng sk-…',
    'Có một mục tiêu đã chốt: không thêm bất kỳ lời gọi mới nào vào blocky, và phiên bản 2 không bao giờ quay về gọi blocky khi lỗi.',
  ],
  use: [
    'Khách hàng đang dùng phiên bản 1 vẫn trò chuyện và tải tài liệu bình thường.',
    'Widget nhúng trên website công khai của khách hàng vẫn chạy qua public-bot-gate.',
    'Phiên bản 2 tra chữ của tài liệu mà phiên bản 1 đã bóc.',
  ],
  issues: [
    ['Phiên bản 2 vẫn phụ thuộc phiên bản 1', 'Nhiều đường còn chạy qua blocky, nên không tắt blocky được.', 'Dựng đường thay thế cho từng đường một, chạy song song, chỉ cắt khi đã hết người gọi. Danh sách phụ thuộc còn sống nằm trong quy tắc atrio-v1-safety.'],
    ['Sửa phiên bản 2 vô tình chạm phiên bản 1', 'Hai hệ thống nằm chung một repo và dùng chung thư viện, nên một giá trị mặc định đổi là cả hai đổi.', 'Thêm mới trước, đừng thay thế. Không sửa tệp cấu hình môi trường dùng chung. Luôn nói rõ trong pull request thay đổi chạm tới mặt nào của phiên bản 1.'],
    ['Phiên bản 2 quay về gọi phiên bản 1 khi lỗi', 'Làm vậy thì không biết hệ thống nào đã trả lời, và phiên bản 1 bị trói vào công việc của phiên bản 2.', 'Khi nguồn của phiên bản 2 hỏng thì trả lỗi 502 hoặc 503 kèm mã, tuyệt đối không quay về gọi blocky.'],
  ],
  stack: 'blocky là Python FastAPI với MongoDB, PostgreSQL (cần vector, vectorscale và pg_textsearch), Redis và textract, cổng 8765. textract là Python với Redis, Postgres và S3, cổng 2701. v1-frontend là Next.js, cổng 3000.',
  live: (r) => `${fmt(r.v1)}/giây vẫn đi qua phiên bản 1`,
};
