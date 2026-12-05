// Khối 11 tới 15 của trang tổng thể nền tảng. MỌI CON SỐ LÀ GIẢ ĐỊNH.
export const modules = [
{
  key: 'integrations', short: 'Kết nối', tag: 'Bên ngoài', title: 'Kết nối: integrations và external-connections',
  role: 'Chỗ nền tảng chạm vào hệ thống của bên thứ ba. integrations lo đăng nhập một lần, OAuth qua Nango, danh mục công cụ và năng lực, OAuth cho MCP, kho chứa thông tin đăng nhập, cấp phát tenant, quyền lợi và SCIM. external-connections giữ quyền truy cập vào hệ thống bên ngoài và vòng đời của token.',
  box: { name: 'Kết nối', sub: 'integrations, external-connections', x: 'integrations', xv: 26, z: 28, w: 8, h: 9, d: 18, color: 'facc15' },
  how: [
    'integrations đã ôm rất nhiều việc, nên repo đặt quy tắc không thêm trách nhiệm mới vào nó.',
    'Thêm một nhà cung cấp Nango hay một mục trong danh mục thì được, thêm một loại việc mới như đồng bộ nội dung thì không.',
    'external-connections thay phần xác thực và vòng đời token mà trước đây Nango lo.',
    'Vẫn đọc MongoDB theo tenant của blocky cho đường SCIM, nên cấp phát người dùng cho khách hàng đang chạy phụ thuộc vào đó.',
    'Các connector DMZ là máy chủ MCP viết bằng Rust, dùng để với tới hệ thống nằm trong mạng của khách hàng.',
  ],
  use: [
    'Nối tài khoản SharePoint của người dùng để agent đọc được tệp trong lúc trả lời.',
    'Cấp phát người dùng từ hệ thống nhân sự của khách hàng qua SCIM.',
    'Cho agent gọi một API nội bộ của khách hàng qua connector DMZ.',
  ],
  issues: [
    ['integrations phình thành service ôm đồm', 'Nó đã có sẵn token OAuth nên việc gì cần token cũng bị đẩy vào đây.', 'Bối cảnh mới thì lập package riêng và chỉ dùng integrations qua API sẵn có. Đây là một mục tiêu dài hạn đã chốt của repo.'],
    ['Tin vào một cờ của API bên thứ ba mà chưa kiểm thật', 'Một cờ của SharePoint có giá trị đúng trên gần như mọi site, kể cả khi tính năng tắt, nên nhánh từ chối không bao giờ chạy và người dùng nhận lỗi 500 thô.', 'Kiểm từng trạng thái mà mã nguồn rẽ nhánh trên một tenant thật, và không bao giờ cho kiểm thử tự bỏ qua dựa trên chính giá trị nó cần kiểm.'],
    ['Phụ thuộc MongoDB của blocky cho SCIM', 'Đường SCIM đọc thẳng MongoDB theo tenant của blocky, nên MongoDB phải sống tới khi có đường thay thế.', 'Dựng đường thay thế trước, chạy song song, rồi mới cắt.'],
  ],
  stack: 'integrations là Hono trên Bun với Postgres và MongoDB, cổng 8787. external-connections theo kiến trúc bounded context đóng, cổng 4084. Nango chạy riêng, cổng 3003 khi chạy máy cá nhân. Connector DMZ viết bằng Rust.',
  live: '`${fmt(r.conn)} lượt gọi ra ngoài/giây`',
  io: {
    in: [['Yêu cầu nối tài khoản', 'Người dùng đồng ý cho truy cập'], ['Webhook của Nango', 'Báo trạng thái kết nối đổi']],
    out: [['Lời gọi tới hệ thống bên ngoài', 'Kèm token còn hạn'], ['Danh mục công cụ', 'Agent biết mình được dùng công cụ nào']],
    examples: [
      { title: 'Liệt kê công cụ đang bật của một tenant', in: 'GET /api/v1/tools\nAuthorization: Bearer <phantom token>', out: '{ "tools": [ { "id": "sharepoint_search", "state": "enabled" }, { "id": "jira_issue_read", "state": "disabled" } ] }' },
    ],
  },
},
{
  key: 'data', short: 'Dữ liệu', tag: 'Nền móng', title: 'Nền móng dữ liệu: Postgres, NATS, Redis, S3, Restate',
  role: 'Lớp hạ tầng mà gần như mọi service đứng lên. Postgres giữ dữ liệu nghiệp vụ và cả vector, NATS là xương sống sự kiện giữa các service, Redis giữ phiên và bộ nhớ tạm, kho đối tượng giữ tệp gốc, Restate làm cho các đường ống dài trở nên bền.',
  box: { name: 'Nền móng', sub: 'Postgres, NATS, Redis, S3, Restate', x: 'data', xv: 10, z: -30, w: 10, h: 10, d: 20, color: '60a5fa' },
  how: [
    'Mỗi service giữ dữ liệu của riêng nó, không service nào đọc bảng của service khác.',
    'Dữ liệu tách theo tenant: database hoặc schema riêng, tùy service.',
    'NATS JetStream mang sự kiện giữa các service, chủ đề đặt theo dạng ai.blockbrain.<miền>.<việc>.vN.',
    'Sự kiện không xử lý được sẽ rơi vào hàng đợi thư chết, chủ đề bắt đầu bằng ai.blockbrain.dlq.',
    'Restate làm đường ống dài trở nên bền, hiện dùng ở knowledge-service và workflows.',
    'Migration luôn sinh bằng công cụ, không bao giờ viết tay, vì viết tay làm hỏng dấu thời gian và bản chụp.',
  ],
  use: [
    'Một service đẩy sự kiện ra để service khác tự xử lý, không phải gọi thẳng.',
    'Tìm theo vector ngay trong Postgres thay vì dựng thêm một kho vector riêng.',
    'Chạy lại đúng chặng đã hỏng của một lần nạp tài liệu.',
  ],
  issues: [
    ['Sự kiện rơi vào thư chết mà không ai nhìn', 'Người tiêu thụ hỏng thì sự kiện vào hàng đợi thư chết và nằm im ở đó.', 'Theo dõi số lượng trong hàng đợi thư chết và báo động khi nó tăng, đừng chỉ dựa vào log.'],
    ['Pool kết nối database cạn', 'Khi tải cao, số kết nối cần vượt pool, nên request xếp hàng rồi hỏng.', 'Đặt kích thước pool theo số bản chạy, và suy giảm có kiểm soát thay vì để treo.'],
    ['Migration viết tay làm lệch nhật ký', 'Dấu thời gian và bản chụp sai thì rất khó sửa sau khi đã nhập vào nhánh chính.', 'Luôn sinh migration bằng công cụ và không sửa tay tệp nhật ký hay bản chụp.'],
  ],
  stack: 'PostgreSQL với pgvector, NATS JetStream, Redis, S3 (MinIO khi chạy máy cá nhân), Restate. Truy cập qua Drizzle và thư viện dùng chung @botticelli/pg-kit, @botticelli/events, @botticelli/nats.',
  live: '`${fmt(r.dbQ)} truy vấn/giây, ${fmt(r.evts)} sự kiện/giây`',
  io: {
    in: [['Truy vấn từ các service', 'Đọc và ghi dữ liệu nghiệp vụ'], ['Sự kiện được công bố', 'Việc đã xảy ra ở một bối cảnh']],
    out: [['Kết quả truy vấn', 'Hàng dữ liệu hoặc kết quả tìm theo vector'], ['Sự kiện giao cho người tiêu thụ', 'Theo chủ đề mà mỗi service đăng ký']],
    examples: [
      { title: 'Một sự kiện dùng token đi qua NATS', in: 'SUBJECT ai.blockbrain.analytics.token-usage.v1\n{ "tenantId": "tnt_7a3c", "userId": "usr_19b4", "model": "gpt-4o-mini", "promptTokens": 1420, "completionTokens": 410 }', out: 'analytics-service nhận, ghi vào Postgres, cập nhật mức dùng Compute Block của người dùng' },
    ],
  },
},
{
  key: 'governance', short: 'Tuân thủ', tag: 'Tuân thủ', title: 'Tuân thủ: audit, disclosure, data-keys',
  role: 'Ba bối cảnh trả lời ba câu hỏi tách bạch. audit ghi việc gì đã xảy ra trong một tenancy, theo thứ tự nào, và bản ghi đó có đủ và còn nguyên không. disclosure quyết dữ liệu nào được rời nền tảng, đi tới đâu, dưới dạng gì. data-keys giữ khóa dữ liệu theo từng chủ thể và quyết khóa đó được giao cho ai.',
  box: { name: 'Tuân thủ', sub: 'audit, disclosure, data-keys', x: 'governance', xv: 34, z: -30, w: 8, h: 9, d: 18, color: 'f472b6' },
  how: [
    'audit nhận các sự kiện mà service khác công bố, xếp từng cái thành một mục trong sổ, và neo chuỗi để phát hiện sửa đổi.',
    'audit phát hiện được cả chỗ thủng trong dòng sự kiện, nên biết bản ghi có đủ không.',
    'disclosure từ chối giao một bản ghi khi chính sách xuất của nền tảng không cho phép.',
    'data-keys chỉ quyết khóa có tồn tại không và giao cho ai, nó không quyết cái gì được niêm phong.',
    'Service nào niêm phong một trường cá nhân thì hỏi data-keys xin khóa.',
    'Cả ba theo kiến trúc bounded context đóng, với thư mục context, contracts và apps riêng.',
  ],
  use: [
    'Trả lời câu hỏi của kiểm toán về việc gì đã xảy ra với dữ liệu của một tenant.',
    'Chặn một đường xuất dữ liệu chưa được chính sách cho phép.',
    'Hủy khóa của một chủ thể khi thực hiện quyền xóa dữ liệu.',
  ],
  issues: [
    ['Thủng trong dòng sự kiện', 'Nếu thiếu sự kiện thì sổ không còn đầy đủ, mà thiếu thì im lặng.', 'audit phát hiện thủng và công bố ra một sự kiện riêng, nên phải theo dõi sự kiện đó.'],
    ['Xuất dữ liệu đi vòng qua chính sách', 'Một đường xuất mới được thêm ở chỗ khác mà không hỏi disclosure.', 'Mọi sink phải đăng ký, và việc giao dữ liệu đi qua đúng một cửa.'],
    ['Hủy khóa trong khi vẫn còn bản ghi cần đọc', 'Hủy khóa là không lấy lại được, nên hủy sai thì mất dữ liệu vĩnh viễn.', 'Tách rõ việc hủy khóa với việc xóa bản ghi, và giữ dấu kiểm toán cho từng lần hủy.'],
  ],
  stack: 'Ba service Hono trên Bun theo kiến trúc bounded context đóng, với Postgres và NATS, cổng 4085, 4088 và 4086.',
  live: '`${fmt(r.evts)} sự kiện/giây được ghi sổ`',
  io: {
    in: [['Sự kiện từ các bối cảnh', 'Việc đã xảy ra ở nơi khác'], ['Yêu cầu xuất dữ liệu', 'Kèm sink và dạng dữ liệu']],
    out: [['Mục trong sổ kiểm toán', 'Có neo để phát hiện sửa đổi'], ['Cho phép hoặc từ chối xuất', 'Kèm lý do']],
    examples: [
      { title: 'Ghi một việc vào sổ kiểm toán', in: 'SUBJECT ai.blockbrain.external-connections.connection-authorized.v1\n{ "tenantId": "tnt_7a3c", "system": "sharepoint", "actor": "usr_19b4" }', out: '{ "entryId": "ent_4410", "seq": 90213, "chain": "ok", "anchoredAt": "2026-12-05T08:00:00Z" }' },
    ],
  },
},
{
  key: 'v1', short: 'Phiên bản 1', tag: 'Hệ thống cũ', title: 'Phiên bản 1: blocky, textract, v1-frontend',
  role: 'Nền tảng cũ, vẫn đang phục vụ khách hàng thật. blocky là backend một khối viết bằng FastAPI, textract nạp tài liệu, v1-frontend là giao diện Next.js. blocky đã bị đánh dấu ngừng phát triển, chỉ nhận sửa lỗi nghiêm trọng, nhưng chưa thể tắt vì nhiều service của phiên bản 2 còn phụ thuộc vào nó.',
  box: { name: 'Phiên bản 1', sub: 'blocky, textract, v1-frontend', x: 'v1', xv: -40, z: 28, w: 9, h: 9, d: 20, color: '94a3b8' },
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
  live: '`${fmt(r.v1)}/giây vẫn đi qua phiên bản 1`',
  io: {
    in: [['Request của khách hàng phiên bản 1', 'Từ v1-frontend và từ widget'], ['Lời gọi từ service phiên bản 2', 'Tra tên người dùng, tên bot, chữ của tài liệu']],
    out: [['Câu trả lời của bot phiên bản 1', 'Kèm nguồn trích dẫn'], ['Dữ liệu tra cứu', 'Cho analytics, reporting và agent']],
    examples: [
      { title: 'Phiên bản 2 tra tên người dùng từ blocky', in: 'GET /api/v1/users/usr_19b4\nX-Tenant: tnt_7a3c', out: '{ "id": "usr_19b4", "displayName": "Người dùng giả lập", "groups": ["nhan-su"] }' },
    ],
  },
},
{
  key: 'obs', short: 'Quan sát', tag: 'Vận hành', title: 'Quan sát: Alloy, Loki, Grafana',
  role: 'Chỗ nhìn thấy chuyện gì đang xảy ra khi đã triển khai. Alloy thu log của container, Loki lưu, Grafana hiển thị và cho truy vấn. Bên cạnh đó analytics-service, reporting và product-insights trả lời câu hỏi về mức dùng và chi phí.',
  box: { name: 'Quan sát', sub: 'Alloy, Loki, Grafana', x: 'obs', xv: 56, z: -30, w: 8, h: 8, d: 16, color: '38bdf8' },
  how: [
    'Mọi service đã triển khai đẩy log container về Loki.',
    'Có hai Grafana riêng: một cho htz-dev và staging, một cho prod và stackit kể từ ngày 11 tháng 11 năm 2026.',
    'Nhãn quan trọng là env (cụm) và deploy (tên deployment của Kubernetes, không phải tên service).',
    'Tên deploy có khi khác tên service, ví dụ blocky hiện ra thành botticelli-blocky-blocky.',
    'Hỏi sai Grafana hoặc sai nhãn deploy thì trả về không dòng nào, không báo lỗi, trông y như service đang im lặng.',
    'analytics-service nhận sự kiện dùng tài nguyên từ NATS rồi áp hạn mức Compute Block theo người dùng.',
  ],
  use: [
    'Tìm nguyên nhân một lỗi đã triển khai mà không cần quyền vào cụm.',
    'Xem một tenant đang tiêu bao nhiêu token và chi phí bao nhiêu.',
    'Cảnh báo khi một người dùng chạm hạn mức Compute Block.',
  ],
  issues: [
    ['Truy vấn đúng nhưng hỏi nhầm Grafana', 'Log của prod đã chuyển sang Grafana khác, nên hỏi chỗ cũ trả về rỗng mà không báo lỗi.', 'Chọn Grafana theo môi trường và theo khoảng thời gian trước khi kết luận là không có log.'],
    ['Đoán sai nhãn deploy', 'Bộ chọn luồng của Loki so khớp đúng tuyệt đối, nên sai một chút là ra rỗng.', 'Liệt kê giá trị nhãn deploy rồi mới truy vấn.'],
    ['Chi phí mô hình phát hiện quá muộn', 'Token tiêu rồi mới thấy trên báo cáo.', 'Đẩy sự kiện dùng token ngay lúc dùng và áp hạn mức Compute Block theo thời gian thực.'],
  ],
  stack: 'Grafana Alloy thu log, Loki lưu, Grafana hiển thị. analytics-service, reporting và product-insights là Hono trên Bun với Postgres và NATS, cổng 4070, 4071 và 4098.',
  live: '`${fmt(r.logLines)} dòng log/giây`',
  io: {
    in: [['Log của container', 'Từ mọi service đã triển khai'], ['Sự kiện dùng tài nguyên', 'Token, lượt gọi, chi phí']],
    out: [['Kết quả truy vấn log', 'Theo môi trường và theo deployment'], ['Báo cáo mức dùng', 'Theo tenant, theo người dùng, theo bot']],
    examples: [
      { title: 'Lấy log của blocky trên môi trường dev', in: '{deploy="botticelli-blocky-blocky", env="htz-dev"} |= "error"', out: '2026-12-05T08:00:01Z  ERROR  tenant tnt_7a3c: không phân giải được knowledge base kb_55a1' },
    ],
  },
},
];
