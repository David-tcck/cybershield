import { serviceSpec } from './_service-kit.mjs';

const toolsModule = {
  key: 'tools', short: 'Công cụ', tag: 'Công cụ', title: 'Công cụ: thứ agent dùng để làm việc thật',
  role: 'Một agent chỉ hữu ích khi nó làm được việc ngoài việc nói. Tầng công cụ là nơi nó tra tri thức, gọi API của khách hàng, chạy mã trong sandbox, soạn bản trình bày, hoặc đọc trí nhớ dài hạn. Mỗi công cụ là một lời gọi ra ngoài, nên cũng là một chỗ có thể chậm hoặc hỏng.',
  box: { name: 'Công cụ', sub: 'tra cứu, gọi API, chạy mã', x: 'tools', xv: 30, z: 26, w: 10, h: 8, d: 18, color: '2dd4bf' },
  how: [
    'Công cụ tra tri thức gọi knowledge-service, là công cụ dùng nhiều nhất.',
    'Công cụ trí nhớ gọi service memory để nhớ và nhắc lại giữa các cuộc trò chuyện.',
    'Công cụ kết nối gọi integrations để với tới hệ thống của khách hàng.',
    'Công cụ bản trình bày chạy trong một container riêng cho mỗi cuộc trò chuyện, agent điều khiển qua API exec của Kubernetes.',
    'Công cụ chạy mã dùng sandbox gVisor do service sandboxes cấp.',
    'Danh mục công cụ và năng lực do integrations giữ, nên bật tắt được theo tenant.',
  ],
  use: [
    'Trả lời một câu hỏi bằng cách tra tài liệu nội bộ rồi trích dẫn.',
    'Soạn một bản trình bày từ dữ liệu người dùng đưa vào.',
    'Tra một phiếu công việc trong hệ thống của khách hàng rồi tóm tắt lại.',
  ],
  issues: [
    ['Một công cụ chậm kéo cả lượt agent chậm', 'Lượt agent chờ công cụ trả lời mới đi tiếp được.', 'Đặt hạn thời gian cho từng công cụ, và cho agent đi tiếp với lời giải thích khi công cụ hết hạn.'],
    ['Công cụ bật cho tenant chưa đủ quyền', 'Danh mục bật công cụ, nhưng kết nối tới hệ thống đích chưa được cấp.', 'Kiểm cả danh mục lẫn kết nối thật trước khi chào công cụ cho mô hình.'],
    ['Tin vào một cờ của API bên thứ ba mà chưa kiểm thật', 'Một cờ của SharePoint đúng trên gần như mọi site kể cả khi tính năng tắt, nên nhánh từ chối không chạy và người dùng nhận lỗi thô.', 'Kiểm từng trạng thái mà mã nguồn rẽ nhánh trên một tenant thật, đừng chỉ kiểm bằng dữ liệu giả.'],
  ],
  stack: 'Công cụ khai bằng @botticelli/capability-registry và @botticelli/openapi-tools, chạy trong tiến trình mastra-operators, gọi ra các service khác.',
  live: '`${fmt(r.toolCalls)} lượt gọi công cụ/giây`',
  io: {
    in: [['Quyết định của mô hình', 'Mô hình chọn công cụ và tham số'], ['Danh mục công cụ', 'Từ integrations, theo tenant']],
    out: [['Kết quả công cụ', 'Đưa lại cho mô hình để đi tiếp'], ['Lỗi công cụ', 'Kèm lời giải thích để agent nói lại cho người dùng']],
    examples: [
      { title: 'Agent gọi công cụ tra tri thức', in: '{ "tool": "kb_search", "args": { "kbId": "kb_55a1", "query": "nghỉ phép năm" } }', out: '{ "hits": 4, "topScore": 0.83, "sources": [ { "doc": "so-tay-nhan-su.pdf", "page": 12 } ] }' },
    ],
  },
};

export default serviceSpec({
  key: 'mastra-operators', name: 'mastra-operators', port: 4111, deploy: 'botticelli-mastra-operators',
  group: 'Lõi sản phẩm',
  title: 'mastra-operators: bộ chạy agent',
  subject: 'bộ điều phối agent của Atrio, nơi một câu hỏi thành một lượt nhiều bước có dùng công cụ và mô hình',
  stackLine: 'Mastra, Hono, Postgres, LiteLLM, NATS',
  lead: 'Bên trong <b>mastra-operators</b>, trái tim của phiên bản 2: một câu hỏi thành một lượt nhiều bước, chọn công cụ, gọi mô hình, trả chữ về dần. Đây cũng là package có nhiều phụ thuộc nhất repo. <b>Mọi con số là giả định, chưa đo.</b>',
  introSub: 'Mô phỏng nội bộ · service đang chạy · Mastra trên Bun, Hono, PostgreSQL, LiteLLM, NATS',
  rps: 150, rpsMax: 20000, pods: 6, perPod: 14, dbPool: 30, qPerWork: 3.4, evtPerWork: 1.4, callPerWork: 2.6,
  pipeline: ['caller', 'http', 'auth', 'authz', 'app', 'tools', 'store', 'bus', 'out', 'obs'],
  extraFlow: { toolCalls: 0 },
  custom: {
    tools: {
      module: toolsModule,
      model: `// Lượt gọi công cụ sinh ra từ lượt agent. GIẢ ĐỊNH: mỗi lượt dùng 2,1 công cụ.
Object.assign(P, { toolsPerTurn: 2.1 });
STAGES.push((f) => { f.toolCalls = f.work * P.toolsPerTurn; });`,
      ui: `HUDS.push((r) => { $('mTools').textContent = fmt(r.toolCalls); });`,
      stats: `  <div class="row"><span>Lượt gọi công cụ mỗi giây</span><b id="mTools"></b></div>`,
      controls: `  <label>Số công cụ mỗi lượt agent <b data-val="toolsPerTurn"></b></label>
  <input type="range" data-param="toolsPerTurn" min="0" max="8" step="0.1" aria-label="Số công cụ mỗi lượt agent">`,
    },
  },
  routes: [],
  tables: ['bb_pptx_checkpoint_sweep_lease'],
  pub: ['ai.blockbrain.agent-runtime.run-completed.v1', 'ai.blockbrain.agent-runtime.provider-disclosed.v1', 'ai.blockbrain.presentation.template-requested.v1', 'ai.blockbrain.presentation.template-completed.v1', 'ai.blockbrain.presentation.template-failed.v1'],
  sub: ['ai.blockbrain.disclosure.platform-consent-set.v1', 'ai.blockbrain.dead-letter.v1'],
  calls: ['LiteLLM', 'knowledge-service', 'workspace', 'memory', 'integrations', 'analytics-service', 'reporting', 'tenants', 'blocky (còn lại từ phiên bản 1)'],
  callers: [
    '<b>frontend</b>: người dùng gõ câu hỏi và nhận chữ trả về dần qua luồng sự kiện.',
    '<b>workflows</b>: một bước của workflow nhờ agent làm một việc.',
    '<b>Các add-in Office</b>: gọi cùng đường như web.',
  ],
  clientLib: '@botticelli/client-mastra',
  fgaObject: 'agent', fgaRelation: 'viewer',
  appRole: 'Vòng lặp của agent: hiểu câu hỏi, chọn công cụ, gọi mô hình, ghép câu trả lời, lặp lại cho tới khi xong. Dựng trên Mastra. Đây là nơi một câu hỏi của người dùng biến thành nhiều lời gọi ra ngoài, nên nó vừa là phần tốn nhất vừa là phần dễ chậm nhất của nền tảng.',
  appSub: 'vòng lặp agent',
  appHow: [
    'Một lượt gồm nhiều bước, mỗi bước có thể gọi mô hình hoặc gọi công cụ.',
    'Đọc định nghĩa agent từ workspace, guardrail và thiết lập mô hình từ tenants.',
    'Gọi mô hình luôn qua LiteLLM, không bao giờ gọi thẳng nhà cung cấp.',
    'Trả kết quả về theo luồng sự kiện, nên người dùng thấy chữ hiện dần thay vì chờ hết lượt.',
    'Công bố sự kiện khi lượt kết thúc, cho analytics và reporting tính mức dùng.',
    'Vẫn còn khoảng hai mươi lăm điểm gọi sang blocky, trong đó chừng ba điểm chạy mỗi lượt bình thường.',
    'Vẫn đọc collection documents-text-data trong MongoDB của blocky để lấy chữ đã bóc.',
  ],
  appUse: [
    'Trả lời một câu hỏi dựa trên tài liệu nội bộ, có trích dẫn.',
    'Chạy một tác vụ nhiều bước như soạn một bản trình bày.',
    'Gọi một hệ thống bên ngoài thay người dùng rồi tóm tắt kết quả.',
  ],
  appIssues: [
    ['Một lượt chạm quá nhiều service', 'Mỗi lượt gọi nhiều service, nên một service chậm làm cả lượt chậm theo.', 'Đặt hạn thời gian cho từng lời gọi và suy giảm có kiểm soát. Quy tắc bounded-client-startup của repo sinh ra từ đúng loại sự cố này.'],
    ['Phụ thuộc còn lại vào blocky', 'Bỏ blocky là hỏng lượt agent và việc tra chữ của tài liệu.', 'Dựng đường riêng cho phiên bản 2 trước, chạy song song, chỉ cắt khi hết người gọi. Không bao giờ để phiên bản 2 quay về gọi blocky khi lỗi.'],
    ['Chờ cờ tính năng vô hạn lúc khởi động', 'Thiếu khóa của Unleash thì client không đồng bộ xong và lời chờ không bao giờ trả về, làm mọi request treo mà không có lỗi nào được ghi.', 'Đặt hạn cho mọi lời chờ phụ thuộc bên ngoài, khởi động ở trạng thái suy giảm, ghi log rõ ràng.'],
  ],
  appIo: {
    in: [['Câu hỏi của người dùng', 'Kèm mã agent và mã luồng trò chuyện'], ['Định nghĩa agent', 'Từ workspace'], ['Guardrail và thiết lập mô hình', 'Từ tenants']],
    out: [['Luồng sự kiện trả lời', 'Từng mẩu chữ kèm nguồn trích dẫn'], ['Sự kiện lượt hoàn tất', 'Cho analytics và reporting'], ['Hiện vật', 'Lưu lại ở workspace']],
    examples: [
      { title: 'Một lượt agent có tra tri thức', in: '{ "agentId": "agt_8f21", "message": "Chính sách nghỉ phép năm nay thế nào?", "threadId": "thr_2c90" }', out: '{ "steps": [ { "tool": "kb_search", "hits": 4 }, { "model": "gpt-4o-mini", "tokens": 1830 } ],\n  "answer": "Theo sổ tay nhân sự, mỗi nhân viên có 12 ngày phép năm.",\n  "sources": [ { "doc": "so-tay-nhan-su.pdf", "page": 12 } ] }' },
    ],
  },
  introOverview: '<b>mastra-operators</b> là bộ chạy agent của Atrio, dựng trên <a href="https://mastra.ai">Mastra</a>. Nó biến một câu hỏi thành một lượt nhiều bước: chọn công cụ, gọi mô hình, ghép câu trả lời, trả về dần. Đây là package có nhiều phụ thuộc nhất trong repo.',
  introProblem: 'Trả lời một câu hỏi thật sự hiếm khi là một lời gọi mô hình. Thường phải tìm tài liệu, đọc trí nhớ cũ, gọi một hệ thống bên ngoài, rồi mới viết câu trả lời. Việc điều phối chuỗi đó, kèm hạn thời gian và xử lý lỗi, là việc của service này.',
  introNotThis: 'nó không giữ định nghĩa agent (workspace làm việc đó), không giữ tài liệu (knowledge-service làm việc đó), và không gọi thẳng nhà cung cấp mô hình (LiteLLM làm việc đó).',
  introArch: 'Mastra trên Bun với Hono, cổng 4111. Không môi trường nào đặt lại cổng này, nên 4111 cũng là cổng khi triển khai. Dùng rất nhiều thư viện chung: capability-registry và openapi-tools cho công cụ, genai-hub-lease cho mô hình, processors, voice-protocol, exchange-onprem, events và nats.',
  introScale: 'Đây là nút thắt tốn nhất của nền tảng, vì mỗi lượt gọi nhiều service và ít nhất một lần gọi mô hình. Khi quá tải thì cách đúng là tăng số bản chạy, vì một lượt không chia nhỏ ra được. Rủi ro lớn thứ hai là chuỗi phụ thuộc: một service chậm ở cuối chuỗi vẫn làm hỏng trải nghiệm ở đầu chuỗi.',
  introStatus: 'Service đang chạy và là nơi tập trung phần lớn công việc của phiên bản 2. Nó vẫn giữ khoảng hai mươi lăm điểm gọi sang blocky, trong đó chừng ba điểm chạy mỗi lượt agent bình thường, cộng với việc đọc thẳng collection documents-text-data trong MongoDB của blocky. Danh sách này nằm trong quy tắc atrio-v1-safety của repo.',
});
