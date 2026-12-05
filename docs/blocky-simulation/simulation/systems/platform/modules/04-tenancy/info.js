SHORT.tenancy = 'Tenant';
INFO.tenancy = {
  title: 'Tenant: tenancy và tenants',
  tag: 'Ranh giới',
  role: 'Trả lời câu hỏi request này thuộc tenant nào và tenant đó được phép gì. tenancy là nguồn sự thật về tenant nào tồn tại, đang ở trạng thái gì, đặt ở đâu và theo chính sách nào. tenants giữ bản ghi tenant chuẩn cùng các thiết lập guardrail và embedding mà agent đọc.',
  how: [
    'Mọi bối cảnh khác đều khóa theo một TenantId, và TenantId sinh ra từ tenancy.',
    'tenancy gọi tổ chức bằng orgId bất biến của iam, không tự mint và không lưu id của Zitadel.',
    'tenants giữ bản ghi tenant chuẩn, cùng thiết lập guardrail và embedding theo từng tổ chức.',
    'Dữ liệu tách theo tenant: mỗi tenant một database hoặc một schema riêng, tùy service.',
    'tenants và knowledge-service cấp phát database theo tenant ngay lúc chạy, nên không bao giờ trỏ migration phá hủy vào database dùng chung.',
  ],
  use: [
    'Tạo một tenant mới khi có khách hàng mới.',
    'Đình chỉ một tenant mà không đụng tới các tenant khác trên cùng cụm.',
    'Đọc thiết lập guardrail của một tổ chức trước khi agent trả lời.',
  ],
  issues: [
    ['Không phân giải được tenant', 'Bối cảnh thiếu thông tin tenant nên request không biết đọc dữ liệu ở đâu.', 'Từ chối sớm và rõ ràng, đừng đoán tenant mặc định. Đoán sai là rò dữ liệu chéo tenant.'],
    ['Một tenant ồn ào chiếm hết tài nguyên dùng chung', 'Tính toán dùng chung còn dữ liệu mới tách riêng, nên một tenant gọi nhiều làm chậm mọi tenant khác.', 'Áp quota theo tenant ở Tyk, và theo dõi phần lưu lượng của từng tenant.'],
    ['Migration phá hủy trỏ vào database dùng chung', 'tenants và knowledge-service cấp database lúc chạy, nên một migration sai phạm vào dữ liệu khách hàng.', 'Không bao giờ trỏ migration phá hủy vào database dùng chung. Quy tắc atrio-v1-safety của repo ghi rõ điều này.'],
  ],
  stack: 'tenancy và tenants đều là Hono trên Bun với Drizzle và Postgres, cổng 4087 và 4061. tenancy theo kiến trúc bounded context đóng, với thư mục context, contracts và apps.',
  live: (r) => `${nf.format(P.tenants)} tenant trên cụm, ${fmt(r.tenantMiss)}/giây không phân giải được`,
};
