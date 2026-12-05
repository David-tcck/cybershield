// Khối 6 tới 10 của trang tổng thể nền tảng. MỌI CON SỐ LÀ GIẢ ĐỊNH.
export const modules = [
{
  key: 'workspace', short: 'Workspace', tag: 'Sản phẩm', title: 'workspace: agent, mẫu, hiện vật',
  role: 'Giữ những thứ người dùng tự định nghĩa trong sản phẩm chat lấy agent làm trung tâm: agent, mẫu dựng sẵn ở dạng chỉ đọc, hiện vật và tệp đính kèm. Khi người dùng mở một cuộc trò chuyện, đây là nơi nói agent đó là ai và được trang bị những gì.',
  box: { name: 'workspace', sub: 'agent, mẫu, hiện vật', x: 'workspace', xv: -18, w: 7, h: 9, d: 18, color: '34d399' },
  how: [
    'Sở hữu định nghĩa agent phiên bản 1, và mẫu ở dạng chỉ đọc.',
    'Giữ hiện vật và tệp đính kèm sinh ra trong lúc trò chuyện.',
    'Gọi OpenFGA để biết ai được xem và sửa agent nào.',
    'Dự án và supervisor tùy biến mới là phần dành sẵn cho phiên bản 2, chưa dựng.',
    'Có khu quản trị riêng cho thư viện agent, plugin và skill dựng sẵn.',
  ],
  use: [
    'Người dựng bot tạo một agent mới từ mẫu.',
    'Chia sẻ một agent cho một nhóm trong tổ chức.',
    'Mở lại một hiện vật mà agent đã tạo ở lần trò chuyện trước.',
  ],
  issues: [
    ['Agent trỏ tới knowledge base đã xóa', 'Định nghĩa agent giữ id của knowledge base, nhưng bên kia xóa mà không ai báo lại.', 'Kiểm tra lúc đọc agent và báo rõ phần nào không còn, thay vì để agent chạy rồi hỏng giữa chừng.'],
    ['Quyền trên agent và quyền trên dữ liệu lệch nhau', 'Người dùng xem được agent nhưng không xem được knowledge base mà agent đọc.', 'Kiểm quyền ở cả hai nơi, và nói rõ trong giao diện phần nào bị thiếu.'],
    ['Mẫu dựng sẵn thiếu tài nguyên đi kèm', 'Mẫu tham chiếu tới biểu tượng hoặc skill chưa được đóng gói cùng.', 'Đóng gói tài nguyên đi kèm vào chính bản dựng và kiểm thử từng mẫu.'],
  ],
  stack: 'Hono trên Bun, Drizzle và Postgres, NATS, OpenFGA. Cổng 4242 khi chạy máy cá nhân.',
  live: '`${fmt(r.rest)}/giây tới được lớp sản phẩm`',
  io: {
    in: [['Yêu cầu mở hoặc sửa agent', 'Kèm bối cảnh người dùng và tenant'], ['Tệp đính kèm', 'Người dùng gửi lên trong lúc trò chuyện']],
    out: [['Định nghĩa agent', 'Tên, hướng dẫn, công cụ, knowledge base gắn kèm'], ['Hiện vật', 'Kết quả agent tạo ra, lưu lại để mở sau']],
    examples: [
      { title: 'Đọc định nghĩa một agent', in: 'GET /api/v1/agents/agt_8f21\nAuthorization: Bearer <phantom token>', out: '{ "id": "agt_8f21", "name": "Trợ lý nhân sự", "tools": ["kb_search", "web_fetch"], "knowledgeBases": ["kb_55a1"] }' },
    ],
  },
},
{
  key: 'agent', short: 'Agent', tag: 'Lõi AI', title: 'mastra-operators: bộ chạy agent',
  role: 'Trái tim của sản phẩm phiên bản 2. Nhận câu hỏi, chọn công cụ, gọi mô hình, đọc tri thức, rồi trả câu trả lời về theo từng mẩu chữ. Dựng trên Mastra, và là nơi tập trung nhiều phụ thuộc nhất trong repo.',
  box: { name: 'mastra-operators', sub: 'bộ chạy agent', x: 'agent', xv: 2, w: 13, h: 13, d: 26, color: 'f59e0b' },
  how: [
    'Một lượt của agent gồm nhiều bước: hiểu câu hỏi, chọn công cụ, gọi mô hình, ghép câu trả lời.',
    'Công cụ gồm tìm trong knowledge base, gọi API bên ngoài qua integrations, chạy mã trong sandbox.',
    'Gọi mô hình luôn đi qua LiteLLM, không gọi thẳng nhà cung cấp.',
    'Đọc bộ nhớ dài hạn từ service memory để nhớ giữa các cuộc trò chuyện.',
    'Vẫn còn khoảng hai mươi lăm điểm gọi sang blocky, trong đó chừng ba điểm chạy trong mỗi lượt agent bình thường.',
    'Vẫn đọc collection documents-text-data trong MongoDB của blocky để lấy chữ đã bóc từ tài liệu.',
    'Trả kết quả về mặt tiền theo dòng sự kiện, nên người dùng thấy chữ hiện dần.',
  ],
  use: [
    'Trả lời một câu hỏi dựa trên tài liệu nội bộ của tổ chức.',
    'Chạy một tác vụ nhiều bước, ví dụ soạn một bản trình bày.',
    'Gọi một hệ thống bên ngoài thay người dùng, ví dụ tra một phiếu công việc.',
  ],
  issues: [
    ['Một lượt agent chạm quá nhiều service', 'Mỗi lượt gọi nhiều service, nên một service chậm làm cả lượt chậm theo.', 'Đặt hạn thời gian cho từng lời gọi và suy giảm có kiểm soát, đừng chờ vô hạn. Quy tắc bounded-client-startup của repo sinh ra từ đúng loại sự cố này.'],
    ['Phụ thuộc còn lại vào blocky', 'Bỏ blocky là hỏng lượt agent và tra cứu chữ của tài liệu.', 'Dựng đường riêng cho phiên bản 2 trước, chạy song song, chỉ cắt khi không còn ai gọi. Không bao giờ để phiên bản 2 quay về gọi blocky khi lỗi.'],
    ['Chờ cờ tính năng vô hạn lúc khởi động', 'Thiếu khóa của Unleash thì client không đồng bộ được và lời chờ không bao giờ trả về, làm mọi request treo.', 'Đặt hạn thời gian cho mọi lời chờ phụ thuộc bên ngoài, khởi động ở trạng thái suy giảm và ghi log rõ ràng.'],
  ],
  stack: 'Mastra trên Bun, Hono, Postgres, NATS, LiteLLM. Cổng 4111, và cổng này cũng là cổng khi triển khai vì không môi trường nào đặt lại.',
  live: '`${fmt(r.agentTurns)} lượt agent/giây, ${fmt(r.toolCalls)} lượt gọi công cụ/giây`',
  io: {
    in: [['Câu hỏi của người dùng', 'Kèm id agent và lịch sử trò chuyện'], ['Định nghĩa agent', 'Từ workspace'], ['Đoạn tri thức', 'Từ knowledge-service']],
    out: [['Dòng sự kiện trả lời', 'Từng mẩu chữ cùng nguồn trích dẫn'], ['Sự kiện dùng tài nguyên', 'Đẩy lên NATS cho analytics và reporting']],
    examples: [
      { title: 'Một lượt agent có dùng tri thức', in: '{ "agentId": "agt_8f21", "message": "Chính sách nghỉ phép năm nay thế nào?", "threadId": "thr_2c90" }', out: '{ "steps": [ { "tool": "kb_search", "hits": 4 }, { "model": "gpt-4o-mini", "tokens": 1830 } ],\n  "answer": "Theo sổ tay nhân sự, mỗi nhân viên có 12 ngày phép năm.",\n  "sources": [ { "doc": "so-tay-nhan-su.pdf", "page": 12 } ] }' },
    ],
  },
},
{
  key: 'knowledge', short: 'Tri thức', tag: 'Tri thức', title: 'Tri thức: knowledge-service, files, media-server',
  role: 'Biến tài liệu thành thứ agent tra được, rồi phục vụ lại nội dung gốc một cách an toàn. knowledge-service nhận tệp, chạy qua một đường ống bền mười một chặng rồi lưu vector vào Postgres. files giữ tệp và quyết định đọc có an toàn không. media-server phục vụ nội dung từ kho đối tượng theo phiên có kiểm soát.',
  box: { name: 'Tri thức', sub: 'knowledge-service, files, media-server', x: 'knowledge', xv: 24, w: 9, h: 11, d: 22, color: '22c55e' },
  how: [
    'knowledge-service nhận tệp rồi chạy đường ống mười một chặng, dùng Restate để chặng nào hỏng thì chạy lại đúng chặng đó.',
    'Kết quả là các đoạn chữ cùng vector, lưu trong Postgres với pgvector.',
    'Khi agent hỏi, service tìm theo ngữ nghĩa rồi trả về các đoạn hợp nhất.',
    'files chỉ lưu tệp và quyết định đọc có an toàn không, nó không hiểu nội dung bên trong.',
    'Việc tách đoạn và lập chỉ mục thuộc về knowledge-service, còn ai được đọc thì do media-server và OpenFGA quyết.',
    'media-server cấp phiên truy cập rồi phục vụ nội dung theo cookie, và vẫn dùng hàm nội soi khóa API của blocky cho khóa sk-…',
  ],
  use: [
    'Tải một bộ tài liệu nội bộ lên rồi hỏi agent dựa trên đó.',
    'Tìm theo ngữ nghĩa trong một knowledge base rất lớn.',
    'Phục vụ lại một trang tài liệu gốc kèm trích dẫn.',
  ],
  issues: [
    ['Tệp rất lớn làm cạn bộ nhớ', 'Đường tải lên nhiều phần đi vòng qua giới hạn 100 MB của Cloudflare, mà bên trong lại tải nguyên tệp xuống bộ nhớ.', 'Giữ lại các giới hạn mà phiên bản 1 đã đặt: loại tệp cho phép, trần dung lượng theo vai trò, trần riêng cho âm thanh và video. Đây chính là ca mà quy tắc prior-art-guard-rails của repo ghi lại.'],
    ['Một chặng của đường ống hỏng giữa chừng', 'Nạp tài liệu là việc dài nhiều bước, hỏng ở giữa thì không biết nên chạy lại từ đâu.', 'Dùng Restate để mỗi chặng bền và chạy lại được, thay vì chạy lại cả đường ống.'],
    ['Khóa API của phiên bản 1 phụ thuộc blocky', 'media-server nội soi khóa sk-… qua blocky, nên cắt blocky là mọi khóa API ngừng chạy.', 'Chuyển sang gateway-auth trước, giữ hai đường song song, chỉ cắt khi đã hết người gọi.'],
  ],
  stack: 'knowledge-service là Hono trên Bun với Restate và Postgres kèm pgvector, cổng 4060. files và media-server cũng Hono trên Bun, cổng 4092 và 8123. Kho đối tượng dùng S3, chạy máy cá nhân thì dùng MinIO.',
  live: '`${fmt(r.kbQ)} lượt tra tri thức/giây`',
  io: {
    in: [['Tệp tải lên', 'Tài liệu, bảng tính, bản trình bày, âm thanh, video'], ['Câu truy vấn', 'Từ agent, kèm phạm vi knowledge base']],
    out: [['Đoạn chữ kèm vector', 'Lưu trong Postgres với pgvector'], ['Kết quả tìm', 'Các đoạn hợp nhất kèm nguồn']],
    examples: [
      { title: 'Tìm theo ngữ nghĩa trong một knowledge base', in: 'POST /api/v1/knowledge-bases/kb_55a1/chunks/search\n{ "query": "nghỉ phép năm", "topK": 4 }', out: '{ "hits": [ { "docId": "doc_77e2", "page": 12, "score": 0.83, "text": "Mỗi nhân viên có 12 ngày phép năm." } ] }' },
    ],
  },
},
{
  key: 'genai', short: 'Mô hình', tag: 'Mô hình', title: 'Mô hình: genai-hub và LiteLLM',
  role: 'Cửa duy nhất ra mọi mô hình ngôn ngữ. genai-hub là nguồn sự thật về thông tin mô hình: danh mục, vòng đời, ánh xạ theo tenant, cấu hình dự phòng. LiteLLM là chỗ lời gọi thật sự đi ra tới nhà cung cấp.',
  box: { name: 'Mô hình', sub: 'genai-hub, LiteLLM', x: 'genai', xv: 46, w: 7, h: 11, d: 18, color: 'f97316' },
  how: [
    'genai-hub giữ danh mục mô hình, trạng thái vòng đời, giá, và mô hình nào bật cho tenant nào.',
    'LiteLLM nhận lời gọi rồi chuyển tới nhà cung cấp tương ứng, nên phần còn lại của nền tảng chỉ biết một giao diện.',
    'Năm nơi gọi LiteLLM: genai-hub, knowledge-service, mastra-operators, memory, decision-map.',
    'Việc xếp hạng lại kết quả tìm cũng đi qua LiteLLM, tới một mô hình cross-encoder riêng.',
    'Không service nào gọi thẳng nhà cung cấp mô hình.',
  ],
  use: [
    'Đổi mô hình mặc định của một tenant mà không phải triển khai lại service nào.',
    'Thêm một mô hình mới vào danh mục rồi bật cho vài tenant trước.',
    'Chuyển sang mô hình dự phòng khi nhà cung cấp chính gặp sự cố.',
  ],
  issues: [
    ['LiteLLM chết là mọi tính năng AI chết', 'Mọi lời gọi mô hình đi qua một chỗ, nên chỗ đó hỏng là hỏng hết.', 'Cấu hình dự phòng trong genai-hub, đặt hạn thời gian rõ ràng, và báo lỗi tử tế thay vì treo.'],
    ['Danh mục mô hình lệch với thực tế nhà cung cấp', 'Nhà cung cấp bỏ một mô hình nhưng danh mục vẫn còn, nên lời gọi hỏng ở tận nơi.', 'Rà danh mục theo định kỳ và đánh dấu vòng đời, repo có skill genai-hub-curate cho việc này.'],
    ['Một tenant tiêu quá nhiều token', 'Chi phí mô hình dồn vào một tenant mà không ai thấy cho tới khi nhận hóa đơn.', 'Đẩy sự kiện dùng token lên NATS để analytics-service áp hạn mức Compute Block.'],
  ],
  stack: 'genai-hub là Hono trên Bun, cổng 4073. LiteLLM là dịch vụ Python chạy trong container, cổng 4001 khi chạy máy cá nhân, kèm một mô hình xếp hạng lại riêng.',
  live: '`${fmt(r.llm)} lượt gọi mô hình/giây`',
  io: {
    in: [['Yêu cầu sinh chữ', 'Từ agent, knowledge-service hoặc memory'], ['Danh mục và ánh xạ tenant', 'Ai được dùng mô hình nào']],
    out: [['Câu trả lời của mô hình', 'Chữ hoặc dòng chữ'], ['Số token đã dùng', 'Đẩy lên NATS để tính chi phí']],
    examples: [
      { title: 'Gọi mô hình qua LiteLLM', in: 'POST /v1/chat/completions\n{ "model": "gpt-4o-mini", "messages": [ { "role": "user", "content": "Tóm tắt đoạn này" } ] }', out: '{ "choices": [ { "message": { "content": "Đoạn này nói về chính sách nghỉ phép." } } ],\n  "usage": { "prompt_tokens": 1420, "completion_tokens": 410 } }' },
    ],
  },
},
{
  key: 'automation', short: 'Tự động', tag: 'Tự động hóa', title: 'Tự động hóa: workflows và sandboxes',
  role: 'Chạy việc nhiều bước mà không cần người ngồi chờ. workflows giữ đồ thị các bước, quyền chạy, biến và bí mật, còn sandboxes cấp môi trường cách ly để chạy mã hoặc một bước của workflow.',
  box: { name: 'Tự động', sub: 'workflows, sandboxes', x: 'automation', xv: 2, z: 28, w: 8, h: 8, d: 16, color: '2dd4bf' },
  how: [
    'Một workflow là đồ thị gồm các nút và cạnh, lưu trong Postgres cùng với quyền và biến.',
    'workflows dùng Restate để một lần chạy là bền, hỏng giữa chừng vẫn chạy tiếp đúng chỗ.',
    'sandboxes cấp một pod gVisor cho mỗi người dùng, dựng theo yêu cầu rồi dọn khi nhàn rỗi hoặc quá hạn.',
    'Bên cạnh đó có sandbox ngắn hạn cho một bước của workflow, chỉ dành cho máy gọi máy.',
    'Có nút phê duyệt, nên một bước có thể dừng chờ người bấm đồng ý.',
    'workflows gọi OpenFGA để biết ai được chạy và sửa workflow nào.',
  ],
  use: [
    'Chạy định kỳ một việc tổng hợp rồi gửi kết quả đi.',
    'Để agent chạy mã trong môi trường cách ly thay vì trong chính service.',
    'Bắt một bước nhạy cảm phải có người phê duyệt.',
  ],
  issues: [
    ['Sandbox bị bỏ quên vẫn chiếm tài nguyên', 'Pod dựng theo yêu cầu nhưng người dùng rời đi mà không ai dọn.', 'Quét theo nhàn rỗi, theo kẹt và theo hạn lưu, đúng như thiết kế của service.'],
    ['Một lần chạy kẹt ở bước phê duyệt', 'Không ai bấm đồng ý nên lần chạy treo vô hạn và giữ tài nguyên.', 'Đặt hạn cho bước phê duyệt và báo cho người có quyền, hết hạn thì kết thúc có trạng thái rõ ràng.'],
    ['Bí mật của workflow lọt vào log', 'Biến và bí mật đi qua nhiều bước, in ra log là rò.', 'Che bí mật ở lớp ghi log và không bao giờ ghi nguyên giá trị biến.'],
  ],
  stack: 'workflows là Hono trên Bun với Drizzle, Postgres, Restate và OpenFGA, cổng 4083. sandboxes cấp pod gVisor, cổng 4091, ảnh chạy nằm ở sandbox-daemon.',
  live: '`${fmt(r.auto)} bước tự động/giây`',
  io: {
    in: [['Kích hoạt', 'Theo lịch, theo webhook, hoặc do agent gọi'], ['Định nghĩa workflow', 'Nút, cạnh, biến, bí mật']],
    out: [['Kết quả từng bước', 'Lưu lại để xem lại và chạy tiếp'], ['Webhook báo xong', 'Gọi về hệ thống của khách hàng']],
    examples: [
      { title: 'Chạy một workflow hai bước', in: 'POST /api/v1/workflows/wf_3b7a/runs\n{ "input": { "kbId": "kb_55a1" } }', out: '{ "runId": "run_91c2", "status": "running",\n  "steps": [ { "id": "n1", "type": "kb_search", "state": "done" }, { "id": "n2", "type": "approval", "state": "waiting" } ] }' },
    ],
  },
},
];
