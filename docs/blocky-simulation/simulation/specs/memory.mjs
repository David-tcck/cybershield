import { serviceSpec } from './_service-kit.mjs';

export default serviceSpec({
  key: 'memory', name: 'memory', port: 4074, owner: '@agentic', deploy: 'botticelli-memory',
  group: 'Lõi sản phẩm',
  title: 'memory: trí nhớ dài hạn của agent',
  subject: 'service giữ trí nhớ bền của agent giữa các cuộc trò chuyện',
  stackLine: 'Hono, Postgres, LiteLLM, NATS',
  lead: 'Bên trong <b>memory</b>: trí nhớ bền của agent, giữ lại giữa các cuộc trò chuyện chứ không mất khi đóng cửa sổ chat. Thuộc epic PDEV-6858, do nhóm @agentic sở hữu. <b>Mọi con số là giả định, chưa đo.</b>',
  introSub: 'Mô phỏng nội bộ · service đang chạy · Hono trên Bun, PostgreSQL, LiteLLM, NATS',
  rps: 70, rpsMax: 8000, pods: 2, perPod: 90, dbPool: 12, qPerWork: 2.8, evtPerWork: 0.3, callPerWork: 0.8,
  pipeline: ['caller', 'http', 'auth', 'app', 'store', 'bus', 'out', 'obs'],
  routes: ['/v1/memory', '/v1/memory/projects', '/v1/internal', '/v1/internal/memory-tool'],
  tables: [], pub: [], sub: [],
  calls: ['LiteLLM (tóm tắt và tạo vector)', 'tenants'],
  callers: [
    '<b>mastra-operators</b>: đọc trí nhớ trước một lượt agent, và ghi lại điều đáng nhớ sau lượt đó.',
    '<b>Công cụ trí nhớ của agent</b>: gọi qua đường <code>/v1/internal/memory-tool</code>.',
    '<b>frontend</b>: cho người dùng xem và xóa những gì trợ lý đang nhớ về mình.',
  ],
  clientLib: '@botticelli/client-memory',
  appRole: 'memory giữ những điều đáng nhớ về một người dùng hoặc một dự án, bền qua nhiều cuộc trò chuyện. Nhờ nó, trợ lý không phải hỏi lại cùng một câu mỗi lần mở cửa sổ chat mới. Đây là trí nhớ tầng hai, tức là tách khỏi lịch sử của một cuộc trò chuyện đơn lẻ.',
  appSub: 'trí nhớ bền của agent',
  appHow: [
    'Ghi lại điều đáng nhớ sau một lượt agent, không ghi nguyên văn toàn bộ cuộc trò chuyện.',
    'Gọi mô hình qua LiteLLM để tóm tắt và tạo vector cho mẩu trí nhớ.',
    'Gom trí nhớ theo người dùng và theo dự án, nên hai bối cảnh không lẫn vào nhau.',
    'Có đường riêng cho công cụ trí nhớ mà agent gọi trong lúc chạy.',
    'Người dùng xem và xóa được những gì hệ thống đang nhớ về mình.',
  ],
  appUse: [
    'Trợ lý nhớ người dùng thích câu trả lời ngắn, nên lần sau trả lời ngắn luôn.',
    'Nhớ bối cảnh của một dự án dài, qua nhiều phiên làm việc.',
    'Người dùng yêu cầu quên hết, và hệ thống xóa thật.',
  ],
  appIssues: [
    ['Nhớ nhầm thành sự thật', 'Một câu nói trong lúc trò chuyện bị ghi lại như một sự thật lâu dài.', 'Chỉ ghi khi đủ tin cậy, gắn nguồn cho mỗi mẩu trí nhớ, và cho người dùng sửa hoặc xóa.'],
    ['Trí nhớ phình ra làm câu trả lời chậm', 'Càng nhớ nhiều thì càng tốn chỗ trong lời nhắc và càng tốn token.', 'Chỉ lấy ra vài mẩu liên quan nhất theo vector, đừng nhét hết vào lời nhắc.'],
    ['Dữ liệu cá nhân nằm lại sau khi xóa tài khoản', 'Trí nhớ là dữ liệu cá nhân, xóa người dùng mà quên xóa trí nhớ là vi phạm.', 'Nghe sự kiện xóa người dùng và dọn theo, đồng thời cho xóa trực tiếp từ giao diện.'],
  ],
  appIo: {
    in: [['Lượt agent vừa kết thúc', 'Để rút ra điều đáng nhớ'], ['Truy vấn trí nhớ', 'Trước một lượt agent mới']],
    out: [['Mẩu trí nhớ liên quan', 'Vài mẩu hợp nhất, không phải toàn bộ'], ['Xác nhận đã ghi hoặc đã xóa', 'Cho giao diện người dùng']],
    examples: [
      { title: 'Lấy trí nhớ liên quan trước một lượt agent', in: 'POST /v1/memory/search\n{ "userId": "usr_19b4", "query": "cách trình bày báo cáo" }', out: '{ "memories": [ { "text": "Người dùng thích báo cáo có phần tóm tắt ở đầu.", "score": 0.78, "source": "thr_2c90" } ] }' },
    ],
  },
  introOverview: '<b>memory</b> là trí nhớ bền của agent, tầng hai, thuộc epic PDEV-6858 và do nhóm <code>@agentic</code> sở hữu. Nó giữ những điều đáng nhớ về một người dùng hoặc một dự án, qua nhiều cuộc trò chuyện.',
  introProblem: 'Lịch sử của một cuộc trò chuyện mất đi khi người dùng mở cửa sổ mới. Nếu trợ lý phải hỏi lại cùng những câu đó mỗi lần thì nó không bao giờ giống một người đồng nghiệp đã quen việc. Trí nhớ bền giải quyết đúng chỗ đó.',
  introNotThis: 'nó không giữ lịch sử đầy đủ của một cuộc trò chuyện, và không thay cho knowledge base, vốn là tài liệu của tổ chức chứ không phải điều nhớ về một người.',
  introArch: 'Hono trên Bun, cổng 4074 khi chạy máy cá nhân. Lưu ý khi triển khai: cấu hình ghim cổng về 4072, nên giá trị 4074 chỉ đúng ở máy cá nhân. Gọi LiteLLM để tóm tắt và tạo vector, dùng Postgres để lưu.',
  introScale: 'Chi phí thật của service này không nằm ở số lời gọi mà ở số lần gọi mô hình: mỗi lần ghi trí nhớ đều cần tóm tắt và tạo vector. Vì vậy LiteLLM chết là memory mất khả năng ghi, dù đọc vẫn chạy. Cần hạn thời gian rõ ràng và đường suy giảm cho nhánh ghi.',
  introStatus: 'Service đang chạy. Một điểm cần nhớ khi đọc cấu hình: cổng mặc định trong mã nguồn là 4074, nhưng bản triển khai ghim về 4072, nên đừng kết luận từ một chỗ.',
});
