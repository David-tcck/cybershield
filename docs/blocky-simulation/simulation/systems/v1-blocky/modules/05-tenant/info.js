// Nội dung giải thích khi bấm vào module "tenant". Đây là khối quan trọng nhất của mô phỏng.
SHORT.tenant = 'Phân giải tenant';
INFO.tenant = {
  title: 'Phân giải tenant: chỗ quyết định request đọc dữ liệu của ai', tag: 'Đang chạy · cách ly ở tầng ứng dụng',
  role: 'Một cụm phục vụ rất nhiều tenant, không phải một. Pod blocky dùng chung cho mọi tenant, chỉ dữ liệu là tách riêng. Khối này là nơi mỗi request được gắn một tenant, và từ đó mọi truy vấn phía sau mới biết phải mở database nào và schema nào. Nếu khối này sai, request đọc nhầm dữ liệu của công ty khác.',
  how: [
    'Tenant suy ra từ token và tên miền, không bao giờ lấy từ nội dung request do client gửi.',
    'Kết quả được đặt vào ngữ cảnh của request, sống đúng trong vòng đời request đó.',
    'Mỗi truy vấn Mongo gọi lại ngữ cảnh để lấy tên database, rồi mới chọn database.',
    'Mỗi giao dịch Postgres đặt <code>SET LOCAL search_path</code> về schema của tenant.',
    'Sổ đăng ký tenant nằm trong database <code>master</code>, collection <code>tenant</code>.',
    'Tên tenant cũng được gắn vào mọi dòng log, nên tra log theo tenant được ngay.',
    'Đây là cách ly bằng quy ước trong mã, không phải hàng rào do hạ tầng dựng.',
  ],
  use: [
    'Một request của công ty A chỉ nhìn thấy tài liệu của công ty A.',
    'Onboard một tenant mới bằng cách tạo database và schema cho nó.',
    'Tra log hoặc hóa đơn theo từng tenant.',
  ],
  issues: [
    ['Cách ly phụ thuộc vào kỷ luật mã, không có hàng rào thật', 'Postgres dùng chung một database, tách bằng schema và <code>search_path</code>. Không có Row Level Security.', 'Bọc mọi truy cập dữ liệu sau một lớp duy nhất đã đặt sẵn ngữ cảnh. Về lâu dài, chuyển sang RLS để database tự chặn thay vì tin vào mã.'],
    ['SET LOCAL không có tác dụng khi chạy ở chế độ autocommit', 'Chính mã nguồn đã cảnh báo điều này. Lệnh chỉ có hiệu lực trong một giao dịch.', 'Buộc mọi truy vấn có ngữ cảnh tenant phải nằm trong một giao dịch. Có bài kiểm tra chạy thử ở chế độ autocommit để bắt lỗi sớm.'],
    ['Tác vụ nền không có ngữ cảnh request', 'Job chạy theo lịch không đi qua HTTP nên không có ngữ cảnh.', 'Job phải tự mang tên database trong dữ liệu công việc của nó, và lớp truy cập đọc từ đó.'],
    ['Mỗi tenant một database làm số kết nối phình theo số tenant', 'Pool kết nối dùng chung nhưng mỗi database vẫn tốn tài nguyên riêng.', 'Theo dõi số database đang hoạt động, đặt trần số kết nối, và gộp tenant nhỏ nếu cần.'],
    ['Không phân giải được tenant thì request không biết đi đâu', 'Tên miền chưa có trong sổ đăng ký, hoặc tổ chức trong token chưa được ánh xạ.', 'Trả lỗi rõ ràng thay vì rơi về một database mặc định. Rơi về mặc định là cách rò rỉ dữ liệu.'],
  ],
  stack: 'starlette-context giữ ngữ cảnh request, sổ đăng ký trong MongoDB <code>master.tenant</code>, schema Postgres tạo khi onboard',
  live: (r) => `${nf.format(P.tenants)} tenant dùng chung ${P.pods} pod. ${fmt(r.rest)} request/giây đang được gắn tenant.${r.tenantMiss > 0.5 ? ` ${fmt(r.tenantMiss)}/giây không phân giải được.` : ''}`,
};
