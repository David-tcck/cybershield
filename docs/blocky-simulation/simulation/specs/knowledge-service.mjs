import { serviceSpec } from './_service-kit.mjs';

const pipelineModule = {
  key: 'ingest', short: 'Đường ống', tag: 'Nạp tài liệu', title: 'Đường ống nạp tài liệu: 11 chặng bền trên Restate',
  role: 'Nơi một tệp biến thành thứ agent tra được. Mười một chặng, mỗi chặng là một hàm thuần trong <code>src/restate/steps/</code>, và chỉ bộ quản lý workflow biết thứ tự. Restate làm cho từng chặng bền, nên hỏng ở chặng bảy thì chạy lại từ chặng bảy chứ không phải từ đầu.',
  box: { name: 'Đường ống nạp', sub: '11 chặng trên Restate', x: 'ingest', xv: 30, z: 26, w: 11, h: 9, d: 18, color: '2dd4bf' },
  how: [
    'Chặng 1 kiểm băm: so ETag của media service với băm đã lưu, giống thì bỏ qua cả tệp.',
    'Chặng 2 định tuyến định dạng, chặng 3 bóc tệp thành chữ, bảng và ảnh.',
    'Chặng 4 cắt đoạn có phần chồng nhau, ảnh đi qua mà không cắt.',
    'Chặng 5 đọc chữ trong ảnh và chú thích ảnh bằng mô hình thị giác.',
    'Chặng 6 bỏ đoạn gần trùng bằng MinHash LSH, chặng 7 sinh tóm tắt, thẻ và bộ ba tri thức.',
    'Chặng 8 tạo vector, chặng 9 ghi khối vào pgvector trong một lần, chặng 10 và 11 tóm tắt lại ở mức tài liệu và mức thư mục.',
    'Một tài liệu đang chạy mà 30 phút không nhích chặng nào sẽ bị chó canh quét khỏi hàng đợi, nên việc kẹt không giữ chỗ mãi.',
  ],
  use: [
    'Tải một bộ tài liệu lên rồi chờ chúng tra được.',
    'Tải lại đúng tệp cũ, chặng kiểm băm bỏ qua và không tốn gì.',
    'Nạp một tệp nén, chặng định tuyến tách nó ra thành các tệp con.',
  ],
  issues: [
    ['Một chặng hỏng làm mất cả lần nạp', 'Nạp tài liệu là việc dài nhiều bước, hỏng giữa chừng thì không biết chạy lại từ đâu.', 'Restate giữ trạng thái từng chặng, nên chạy lại đúng chặng hỏng. Mỗi chặng phải là hàm thuần để chạy lại cho cùng kết quả.'],
    ['Lời chờ không có trần làm kẹt chặng', 'Chờ lấy một kết nối từ pool mặc định là chờ mãi, và trần thời gian câu truy vấn không che được việc đó.', 'Đặt trần cho chính việc chờ kết nối, và trần riêng cho mỗi lời gọi media service. Đây là bài học PDEV-7939 ghi ngay trong README của service.'],
    ['Tệp rất lớn làm cạn bộ nhớ', 'Đường tải lên nhiều phần đi vòng qua giới hạn 100 MB của Cloudflare, nên tệp rất lớn vào được tới đây.', 'Giữ lại các giới hạn phiên bản 1 đã đặt: loại tệp cho phép, trần dung lượng theo vai trò, trần riêng cho âm thanh và video.'],
  ],
  stack: 'Restate cho tính bền, các chặng là hàm thuần trong src/restate/steps/, bộ quản lý ở src/restate/knowledge-base-manager.ts. Cổng xử lý Restate là 9081 khi chạy máy cá nhân.',
  live: '`${fmt(r.ingest)} chặng nạp/giây đang chạy`',
  io: {
    in: [['Tệp vừa tải lên', 'Qua media service'], ['Sự kiện file-uploaded', 'Kích hoạt đường ống']],
    out: [['Đoạn chữ kèm vector', 'Ghi vào pgvector'], ['Tóm tắt tài liệu và thư mục', 'Kèm vector riêng'], ['Số đo từng chặng', 'Thời lượng và số lỗi mỗi chặng']],
    examples: [
      { title: 'Một tệp đi hết đường ống', in: '{ "docId": "doc_77e2", "kbId": "kb_55a1", "file": "so-tay-nhan-su.pdf", "bytes": 2410000 }', out: '{ "stages": 11, "chunks": 184, "images": 12, "duplicatesRemoved": 6, "state": "indexed" }' },
    ],
  },
};

export default serviceSpec({
  key: 'knowledge-service', name: 'knowledge-service', port: 4060, deploy: 'botticelli-knowledge-service',
  group: 'Tri thức và tệp',
  title: 'knowledge-service: nạp tài liệu và tìm theo ngữ nghĩa',
  subject: 'service biến tài liệu thành vector trong pgvector và trả lời truy vấn tìm theo ngữ nghĩa',
  stackLine: 'Hono, Restate, Postgres với pgvector, LiteLLM',
  lead: 'Bên trong <b>knowledge-service</b>: nhận tệp, chạy đường ống bền mười một chặng trên Restate, lưu vector vào PostgreSQL với pgvector, rồi trả lời truy vấn tìm theo ngữ nghĩa. <b>Mọi con số là giả định, chưa đo.</b>',
  introSub: 'Mô phỏng nội bộ · service đang chạy · Hono trên Bun, Restate, PostgreSQL với pgvector, LiteLLM, OpenFGA',
  rps: 180, rpsMax: 20000, pods: 4, perPod: 70, dbPool: 30, qPerWork: 3.2, evtPerWork: 0.6, callPerWork: 1.1,
  pipeline: ['caller', 'http', 'auth', 'authz', 'app', 'ingest', 'store', 'bus', 'out', 'obs'],
  extraFlow: { ingest: 0 },
  custom: {
    ingest: {
      module: pipelineModule,
      model: `// Chặng nạp tài liệu chạy nền, không nằm trên đường trả lời người dùng. GIẢ ĐỊNH toàn bộ.
Object.assign(P, { uploads: 3 });
STAGES.push((f) => { f.ingest = P.uploads * 11; });   // mỗi tệp đi qua 11 chặng`,
      ui: `HUDS.push((r) => { $('mIngest').textContent = fmt(r.ingest); });
STORIES.push((r) => r.ingest > 300 ? [{ level: 'note', html: \`<p class="muted">Đường ống nạp đang chạy \${fmt(r.ingest)} chặng mỗi giây. Phần này chạy nền qua Restate, nên nó tranh pool kết nối với đường trả lời người dùng nhưng không chặn đường đó.</p>\` }] : []);`,
      stats: `  <div class="row"><span>Chặng nạp mỗi giây</span><b id="mIngest"></b></div>`,
      controls: `  <label>Tệp tải lên mỗi giây <b data-val="uploads"></b></label>
  <input type="range" data-param="uploads" min="0" max="60" step="1" aria-label="Tệp tải lên mỗi giây">`,
    },
  },
  routes: ['/api/v1', '/api/v1/internal/knowledge-bases', '/api/v1/internal/documents', '/api/v1/internal/libraries', '/api/v1/internal/knowledge-contexts', '/api/v1/internal/predefined-bots', '/:id/chunks', '/:id/chunks/search', '/:id/documents', '/:id/directories', '/:id/triples'],
  tables: [],
  pub: ['ai.blockbrain.knowledge.knowledge-base-created.v1', 'ai.blockbrain.knowledge.file-uploaded.v1', 'ai.blockbrain.knowledge.kb-description-updated.v1', 'ai.blockbrain.knowledge.folder-description-updated.v1'],
  sub: ['ai.blockbrain.knowledge.file-uploaded.v1'],
  calls: ['media-server', 'LiteLLM', 'OpenFGA', 'tenants'],
  callers: [
    '<b>mastra-operators</b>: tra tri thức trong lúc agent trả lời.',
    '<b>frontend</b>: tạo knowledge base, tải tài liệu lên, xem tiến độ nạp.',
    '<b>workflows</b>: một bước của workflow tra knowledge base.',
  ],
  clientLib: '@botticelli/client-knowledge',
  fgaObject: 'knowledge_base', fgaRelation: 'viewer',
  appRole: 'Phần trả lời truy vấn: nhận câu hỏi, tìm theo ngữ nghĩa trong pgvector, xếp hạng lại, rồi trả về các đoạn hợp nhất kèm nguồn. Đây là đường nóng, tách hẳn với đường ống nạp tài liệu vốn chạy nền.',
  appSub: 'tìm theo ngữ nghĩa',
  appHow: [
    'Nhận truy vấn kèm phạm vi knowledge base, hỏi OpenFGA xem người dùng có được đọc không.',
    'Tạo vector cho câu truy vấn qua LiteLLM rồi tìm láng giềng gần trong pgvector.',
    'Xếp hạng lại kết quả bằng mô hình cross-encoder, cũng gọi qua LiteLLM.',
    'Hợp nhất các đoạn liền nhau để câu trả lời đọc được, và kèm nguồn trích dẫn.',
    'Quản lý knowledge base, thư mục, tài liệu, đoạn và bộ ba tri thức.',
    'Mỗi tenant một database riêng, cấp phát ngay lúc chạy.',
  ],
  appUse: [
    'Agent tra tài liệu nội bộ để trả lời một câu hỏi.',
    'Người dùng tìm trong một knowledge base rất lớn.',
    'Hiển thị lại đúng trang tài liệu gốc kèm trích dẫn.',
  ],
  appIssues: [
    ['Chờ kết nối database không có trần', 'Thư viện mặc định chờ mãi khi pool cạn, và trần thời gian câu truy vấn không che việc chờ lấy kết nối.', 'Đặt trần riêng cho việc chờ kết nối. README của service ghi rõ mặc định là chờ vô hạn, và đó là lý do biến cấu hình này tồn tại.'],
    ['Tìm ra kết quả nhưng không có quyền đọc', 'Phân quyền và dữ liệu nằm ở hai chỗ, nên kết quả tìm có thể vượt quyền.', 'Lọc theo quyền trước khi trả về, đừng lọc ở phía giao diện.'],
    ['Truy vấn vector nặng hơn truy vấn thường nhiều lần', 'Tìm láng giềng gần tốn hơn một truy vấn khóa chính rất nhiều.', 'Giới hạn số kết quả lấy ra, dùng chỉ mục phù hợp, và nhớ tạm truy vấn lặp lại.'],
  ],
  appIo: {
    in: [['Câu truy vấn', 'Kèm phạm vi knowledge base và bối cảnh người dùng'], ['Thao tác quản lý', 'Tạo knowledge base, thư mục, tài liệu']],
    out: [['Kết quả tìm', 'Các đoạn hợp nhất kèm điểm và nguồn'], ['Trạng thái nạp', 'Tài liệu đang ở chặng nào']],
    examples: [
      { title: 'Tìm theo ngữ nghĩa', in: 'POST /api/v1/knowledge-bases/kb_55a1/chunks/search\n{ "query": "nghỉ phép năm", "topK": 4 }', out: '{ "hits": [ { "docId": "doc_77e2", "page": 12, "score": 0.83, "text": "Mỗi nhân viên có 12 ngày phép năm." } ] }' },
    ],
  },
  introOverview: '<b>knowledge-service</b> nhận tệp, chạy chúng qua một đường ống bền mười một chặng trên Restate, lưu vector vào PostgreSQL với pgvector, và mở API tìm theo ngữ nghĩa. Đây là phần làm cho trợ lý trả lời được dựa trên tài liệu của chính tổ chức.',
  introProblem: 'Một tài liệu PDF không tra được. Muốn trợ lý trích dẫn đúng trang thì phải bóc chữ, cắt đoạn, hiểu cả ảnh và bảng, tạo vector, rồi tìm theo ý nghĩa chứ không theo từ khóa. Việc đó dài, hay hỏng giữa chừng, và phải làm lại được mà không chạy lại từ đầu.',
  introNotThis: 'nó không giữ tệp gốc (files và media-server làm việc đó) và không quyết ai được đọc (OpenFGA và media-server làm việc đó).',
  introArch: 'Hono trên Bun, cổng 4060 cho API HTTP, cổng 9081 cho bộ xử lý Restate khi chạy máy cá nhân. Hai đường tách bạch: đường nóng trả lời truy vấn, và đường ống nạp chạy nền qua Restate. Mỗi tenant một database riêng, cấp phát lúc chạy.',
  introScale: 'Hai đường tranh nhau cùng một pool kết nối, nên một đợt nạp lớn làm chậm đường trả lời. Bài học đã ghi trong README là mọi lời chờ phải có trần: chờ lấy kết nối, gọi media service, và đọc thân phản hồi. Một tài liệu kẹt quá 30 phút sẽ bị quét khỏi hàng đợi để không giữ chỗ mãi.',
  introStatus: 'Service đang chạy và là một trong hai nơi dùng Restate. Nó vẫn gọi media-server để lấy tệp, và phần chữ của tài liệu phiên bản 1 vẫn nằm trong MongoDB của blocky, nơi mastra-operators đọc thẳng.',
});
