SHORT.identity = 'Danh tính';
INFO.identity = {
  title: 'Danh tính: Zitadel, gateway-auth, iam',
  tag: 'Danh tính',
  role: 'Trả lời câu hỏi người gọi là ai. Zitadel là nơi con người thật sự đăng nhập. gateway-auth là biên phantom token: nó đổi khóa API dạng sk-… thành JWT RS256 ngắn hạn và công bố khóa công khai để cả nền tảng tin được. iam sở hữu orgId và liên kết mỗi tổ chức với tổ chức bên nhà cung cấp danh tính.',
  how: [
    'Người dùng đăng nhập ở Zitadel, nhận JWT, mặt tiền gửi kèm JWT đó ở mọi lời gọi.',
    'Máy gọi máy thì dùng khóa API dạng sk-…, gateway-auth đổi nó lấy một phantom token RS256 ngắn hạn.',
    'gateway-auth công bố khóa công khai, nên service nào cũng kiểm được chữ ký mà không phải hỏi lại.',
    'iam mint và sở hữu orgId, liên kết tổ chức với bên nhà cung cấp danh tính, đình chỉ hoặc khôi phục tổ chức.',
    'iam không tự xác thực con người (Zitadel làm việc đó) và không quyết định tenant nào tồn tại (tenancy làm việc đó).',
    'Thư viện dùng chung @botticelli/auth giữ phần kiểm token, không service nào tự viết lại.',
  ],
  use: [
    'Một người dùng đăng nhập rồi gọi API bằng JWT của Zitadel.',
    'Một hệ thống của khách hàng gọi API bằng khóa sk-… và nhận phantom token.',
    'Đình chỉ một tổ chức khi hợp đồng kết thúc.',
  ],
  issues: [
    ['Kiểm token viết lại trong từng service', 'Mỗi service tự nội soi token theo cách riêng nên hành vi bảo mật lệch nhau.', 'Bắt buộc dùng @botticelli/auth. Quy tắc này nằm ngay trong CLAUDE.md của repo.'],
    ['Khóa API của v1 vẫn do blocky kiểm', 'media-server vẫn gọi hàm nội soi khóa sk-… của blocky, nên bỏ blocky là mọi khóa API v1 ngừng hoạt động.', 'Chuyển sang gateway-auth trước, giữ đường cũ chạy song song, chỉ cắt khi không còn ai gọi.'],
    ['Phantom token hết hạn giữa một tác vụ dài', 'Token rất ngắn hạn, tác vụ chạy lâu dùng lại token cũ thì bị từ chối.', 'Lấy token mới ngay trước mỗi chặng gọi, đừng giữ token qua các bước dài.'],
  ],
  stack: 'Zitadel làm nhà cung cấp danh tính, gateway-auth (Hono, Bun, Redis, cổng 4080) phát JWT RS256, iam giữ orgId trong Postgres. Thư viện dùng chung @botticelli/auth.',
  live: (r) => `${fmt(r.unauth)}/giây bị loại vì token hỏng`,
};
