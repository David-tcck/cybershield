// Các khối của trang tổng thể nền tảng. Tách riêng cho dễ đọc, platform.mjs nhập vào.
// MỌI CON SỐ LÀ GIẢ ĐỊNH.
export const modules = [
{
  key: 'client', short: 'Mặt tiền', tag: 'Người dùng', title: 'Mặt tiền: web, back-office, add-in, web component',
  role: 'Chỗ người dùng thật sự gõ câu hỏi và tải tài liệu lên. Trong repo có nhiều mặt tiền khác nhau cùng gọi vào một nền tảng: frontend (React Router 7) cho khách hàng, backoffice cho nhân viên Blockbrain, v1-frontend (Next.js) cho nền tảng cũ, các add-in Office và SharePoint, cùng web component nhúng vào trang web của khách qua public-bot-gate.',
  box: { name: 'Mặt tiền', sub: 'frontend, backoffice, add-in, widget', x: 'client', xv: -96, w: 9, h: 9, d: 30, color: '7dd3fc' },
  how: [
    'frontend là ứng dụng React Router 7 chạy trên Bun, dựng cả phía máy chủ, cổng 5173 khi chạy máy cá nhân.',
    'backoffice là host riêng cho nhân viên, đăng nhập OIDC với PKCE, token nằm ở Redis chứ không xuống trình duyệt.',
    'Các add-in Office (Word, Excel, PowerPoint, Outlook, OneNote) và phần mở rộng SharePoint gọi cùng API như web.',
    'Web component nhúng vào trang khách hàng đi qua public-bot-gate, không nói chuyện thẳng với các service bên trong.',
    'Mọi mặt tiền đều gửi kèm token của người dùng, không có mặt tiền nào tự gọi database.',
  ],
  use: [
    'Nhân viên của một khách hàng hỏi chatbot một câu dựa trên tài liệu nội bộ.',
    'Người dựng bot tải tài liệu lên knowledge base rồi chỉnh cấu hình agent.',
    'Nhân viên Blockbrain mở back-office để xem và sửa cấu hình của một tenant.',
    'Người dùng cuối bấm vào widget trên website công khai của khách hàng.',
  ],
  issues: [
    ['Mỗi mặt tiền tự suy ra tenant một kiểu', 'Chuỗi tenant được dựng ở nhiều chỗ khác nhau, ứng dụng chính và provider của web component không dùng chung một hàm.', 'Gom về một hàm duy nhất mỗi phía, rồi thêm kiểm thử so khớp hai phía. Quy tắc feature-flag-parity trong repo nói rõ điều này.'],
    ['Cờ tính năng lệch giữa mặt tiền và backend', 'Mặt tiền hỏi cờ với bối cảnh khác backend, nên giao diện bật mà API lại từ chối.', 'Mọi phía gửi đủ tenant và vai trò người dùng khi hỏi cờ, và kiểm thử cả hai nhánh bật tắt.'],
    ['Thêm dấu gạch chéo cuối URL là 404', 'Hono không khớp đường dẫn có dấu gạch chéo thừa, nên gọi /tenants/ trả về 404 trong khi /tenants thì chạy.', 'Bỏ dấu gạch chéo trước phần truy vấn khi dựng URL ở mặt tiền.'],
  ],
  stack: 'React Router 7, Vite, TailwindCSS, Next.js (v1-frontend), Office.js, Lit (web component). Chạy trên Bun, đóng gói bằng Docker, điều phối bằng moonrepo.',
  live: '`${fmt(r.inn)} request/giây đi vào nền tảng`',
  io: {
    in: [['Thao tác của người dùng', 'Gõ câu hỏi, tải tệp, bấm nút trong giao diện'], ['Token đăng nhập', 'JWT của Zitadel, hoặc phiên đăng nhập của back-office']],
    out: [['Lời gọi HTTPS', 'Đi tới gateway, luôn kèm token và bối cảnh tenant'], ['Luồng SSE', 'Nhận câu trả lời của agent theo từng mẩu chữ']],
    examples: [
      { title: 'Người dùng hỏi một câu trong giao diện web', in: 'POST /v2/api/chat/stream\nAuthorization: Bearer <JWT của Zitadel>\n{ "agentId": "agt_8f21", "message": "Chính sách nghỉ phép năm nay thế nào?" }', out: 'HTTP/1.1 200 OK\ncontent-type: text/event-stream\n\ndata: {"type":"text","value":"Theo tài liệu nhân sự"}\ndata: {"type":"source","doc":"so-tay-nhan-su.pdf","page":12}' },
    ],
  },
},
{
  key: 'edge', short: 'Biên', tag: 'Biên mạng', title: 'Biên: Cloudflare, Ingress, Tyk gateway',
  role: 'Cửa vào duy nhất của cụm. Cloudflare đứng ngoài cùng, Ingress controller đưa lưu lượng vào trong cụm, rồi Tyk OSS gateway định tuyến từng đường dẫn tới đúng service và áp quota. tyk-reconciler giữ cho định nghĩa API trong Tyk luôn khớp với OpenAPI sống của từng service.',
  box: { name: 'Biên', sub: 'Cloudflare, Ingress, Tyk', x: 'edge', xv: -80, w: 7, h: 11, d: 26, color: '38bdf8' },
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
  live: '`${fmt(r.blocked)}/giây bị chặn ở biên`',
  io: {
    in: [['Request HTTPS từ Internet', 'Mọi lời gọi từ mặt tiền và từ hệ thống của khách hàng'], ['OpenAPI của từng service', 'tyk-reconciler đọc để dựng định nghĩa API']],
    out: [['Request đã định tuyến', 'Chuyển tới đúng service trong cụm'], ['429 hoặc 413', 'Khi vượt giới hạn tốc độ hoặc vượt kích thước cho phép']],
    examples: [
      { title: 'Vượt quota của tenant', in: 'POST /v2/api/chat/stream\nHost: khach-hang.example\nX-Forwarded-For: 203.0.113.44', out: 'HTTP/1.1 429 Too Many Requests\nretry-after: 30\n{ "error": "quota_exceeded", "scope": "tenant" }' },
    ],
  },
},
{
  key: 'identity', short: 'Danh tính', tag: 'Danh tính', title: 'Danh tính: Zitadel, gateway-auth, iam',
  role: 'Trả lời câu hỏi người gọi là ai. Zitadel là nơi con người thật sự đăng nhập. gateway-auth là biên phantom token: nó đổi khóa API dạng sk-… thành JWT RS256 ngắn hạn và công bố khóa công khai để cả nền tảng tin được. iam sở hữu orgId và liên kết mỗi tổ chức với tổ chức bên nhà cung cấp danh tính.',
  box: { name: 'Danh tính', sub: 'Zitadel, gateway-auth, iam', x: 'identity', xv: -64, w: 7, h: 10, d: 22, color: 'a78bfa' },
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
  live: '`${fmt(r.unauth)}/giây bị loại vì token hỏng`',
  io: {
    in: [['JWT của Zitadel', 'Token của một con người đã đăng nhập'], ['Khóa API sk-…', 'Khóa mờ của một hệ thống gọi máy sang máy']],
    out: [['Phantom token', 'JWT RS256 ngắn hạn, ký bởi gateway-auth'], ['Bối cảnh người dùng', 'userId, orgId và vai trò, đọc từ claim']],
    examples: [
      { title: 'Đổi khóa API lấy phantom token', in: 'POST /api/v1/internal/token\n{ "apiKey": "sk-giả-lập-không-dùng-thật" }', out: '{ "access_token": "<JWT RS256>", "expires_in": 300, "org_id": "org_41d2" }' },
    ],
  },
},
{
  key: 'tenancy', short: 'Tenant', tag: 'Ranh giới', title: 'Tenant: tenancy và tenants',
  role: 'Trả lời câu hỏi request này thuộc tenant nào và tenant đó được phép gì. tenancy là nguồn sự thật về tenant nào tồn tại, đang ở trạng thái gì, đặt ở đâu và theo chính sách nào. tenants giữ bản ghi tenant chuẩn cùng các thiết lập guardrail và embedding mà agent đọc.',
  box: { name: 'Tenant', sub: 'tenancy, tenants', x: 'tenancy', xv: -50, w: 6, h: 9, d: 20, color: '818cf8' },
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
  live: '`${nf.format(P.tenants)} tenant trên cụm, ${fmt(r.tenantMiss)}/giây không phân giải được`',
  io: {
    in: [['orgId từ iam', 'Tên bất biến của một tổ chức'], ['Bối cảnh request', 'Tên miền hoặc claim trong token']],
    out: [['TenantId', 'Khóa mà mọi bối cảnh khác dùng'], ['Chính sách của tenant', 'Trạng thái, nơi đặt, guardrail, thiết lập embedding']],
    examples: [
      { title: 'Phân giải tenant từ tên miền', in: 'GET /api/v1/internal/tenants/resolve?host=khach-hang.example', out: '{ "tenantId": "tnt_7a3c", "orgId": "org_41d2", "state": "active", "placement": "htz-dev" }' },
    ],
  },
},
{
  key: 'authz', short: 'Quyền', tag: 'Phân quyền', title: 'Quyền: OpenFGA và access',
  role: 'Trả lời câu hỏi người này có được làm việc này trên đối tượng kia không. OpenFGA giữ quan hệ quyền theo mô hình quan hệ, access là service quản lý khóa API, vai trò, nhóm và chính sách truy cập tính năng, đồng thời là mặt điều khiển của OpenFGA.',
  box: { name: 'Quyền', sub: 'OpenFGA, access', x: 'authz', xv: -36, w: 6, h: 9, d: 18, color: 'c084fc' },
  how: [
    'access giữ sổ khóa API và điểm phân giải theo kiểu phantom token, cùng vai trò, nhóm và chính sách truy cập tính năng.',
    'OpenFGA trả lời câu hỏi quan hệ: người dùng này có quan hệ gì với knowledge base hay workflow kia.',
    'Sáu nơi trong repo gọi OpenFGA: access, blocky, integrations, knowledge-service, workflows, workspace.',
    'OpenFGA chạy sau tường lửa mặc định chặn, nên mỗi service gọi nó đều phải nằm trong danh sách cho phép.',
    'Thiếu danh sách cho phép thì lời gọi bị thả im lặng và hiện ra thành timeout 10 giây, không phải lỗi từ chối.',
  ],
  use: [
    'Kiểm tra một người dùng có được đọc một knowledge base không.',
    'Cấp quyền chạy một workflow cho một nhóm người.',
    'Thu hồi một khóa API đang dùng.',
  ],
  issues: [
    ['Service mới gọi OpenFGA bị timeout 10 giây', 'Namespace của service chưa có trong danh sách cho phép, nên gói tin bị thả, không phải bị từ chối.', 'Thêm namespace vào openfga.fromNamespaces ở mọi môi trường cùng lúc. Quy tắc openfga-client-onboarding của repo mô tả đúng ca này, nó từng tốn nhiều giờ khi đưa access lên.'],
    ['Thiếu URL của service trong cấu hình đã triển khai', 'Mã nguồn để mặc định là localhost, nên khi triển khai lời gọi thất bại và hiện ra thành lỗi phân quyền.', 'Thêm URL của service đích vào cấu hình triển khai ở mọi môi trường, và ghi URL vào log khi lỗi.'],
    ['Mô hình quan hệ và mã nguồn lệch nhau', 'Mô hình trong OpenFGA đổi nhưng service vẫn hỏi theo quan hệ cũ.', 'Đưa mô hình vào mã nguồn và áp dụng khi khởi động, rồi kiểm thử với một store thật.'],
  ],
  stack: 'OpenFGA chạy riêng trong namespace openfga, access là Hono trên Bun với Postgres, cổng 4081. Chính sách mạng dùng Cilium ở htz-dev, staging và prod, Calico ở stackit.',
  live: '`${fmt(r.denied)}/giây bị từ chối quyền`',
  io: {
    in: [['Bối cảnh người dùng', 'userId, orgId, vai trò'], ['Câu hỏi quan hệ', 'Đối tượng và hành động cần kiểm']],
    out: [['Cho phép hoặc từ chối', 'Một câu trả lời nhị phân'], ['Danh sách đối tượng', 'Những thứ người này được xem']],
    examples: [
      { title: 'Kiểm quyền đọc một knowledge base', in: 'POST /stores/<store>/check\n{ "tuple_key": { "user": "user:usr_19b4", "relation": "viewer", "object": "knowledge_base:kb_55a1" } }', out: '{ "allowed": true }' },
    ],
  },
},
];
