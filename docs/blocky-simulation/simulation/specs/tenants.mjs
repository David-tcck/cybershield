import { serviceSpec } from './_service-kit.mjs';

export default serviceSpec({
  key: 'tenants', name: 'tenants', port: 4061, deploy: 'botticelli-tenants',
  group: 'Biên và danh tính',
  title: 'tenants: bản ghi tenant chuẩn và thiết lập của tổ chức',
  subject: 'service giữ bản ghi tenant chuẩn cùng thiết lập guardrail và embedding mà agent đọc',
  stackLine: 'Hono, Drizzle, Postgres',
  lead: 'Bên trong <b>tenants</b>: bản ghi tenant chuẩn, cùng thiết lập guardrail, thiết lập mô hình và chính sách phiên mà agent đọc trước khi trả lời. Cấp phát database theo tenant ngay lúc chạy. <b>Mọi con số là giả định, chưa đo.</b>',
  introSub: 'Mô phỏng nội bộ · service đang chạy · Hono trên Bun, Drizzle, PostgreSQL, database theo tenant',
  rps: 120, rpsMax: 10000, pods: 2, perPod: 130, dbPool: 16, qPerWork: 2.0, evtPerWork: 0.3, callPerWork: 0.3,
  routes: ['/api/v1/guardrail-settings', '/api/v1/model-settings', '/api/v1/session-policy', '/api/v1/staff/tenants', '/api/v1/telemetry', '/api/v1/internal'],
  tables: [], pub: [], sub: [],
  calls: ['access', 'OpenFGA'],
  callers: [
    '<b>mastra-operators</b>: đọc guardrail và thiết lập mô hình trước khi chạy một lượt agent.',
    '<b>frontend</b>: hiển thị và sửa thiết lập của tổ chức.',
    '<b>backoffice</b>: nhân viên Blockbrain xem và sửa bản ghi tenant.',
  ],
  fgaObject: 'tenant', fgaRelation: 'admin',
  appRole: 'tenants giữ bản ghi tenant chuẩn và những thiết lập mà sản phẩm đọc mỗi khi chạy: guardrail, thiết lập mô hình, chính sách phiên. Nó cũng cấp phát database theo tenant ngay lúc chạy, nên đây là một trong hai chỗ trong repo mà một migration phá hủy trỏ nhầm sẽ phạm vào dữ liệu khách hàng thật.',
  appSub: 'bản ghi tenant, guardrail, thiết lập mô hình',
  appHow: [
    'Giữ bản ghi tenant chuẩn, dùng chung cho cả sản phẩm.',
    'Giữ thiết lập guardrail và embedding theo từng tổ chức, là thứ agent đọc trước khi trả lời.',
    'Giữ chính sách phiên, quyết định một phiên trò chuyện sống bao lâu.',
    'Cấp phát database theo tenant ngay lúc chạy, cùng kiểu với knowledge-service.',
    'Có đường riêng cho nhân viên Blockbrain dưới /api/v1/staff/tenants, tách khỏi đường của khách hàng.',
  ],
  appUse: [
    'Agent đọc guardrail của tổ chức trước khi sinh câu trả lời.',
    'Quản trị của tổ chức đổi mô hình mặc định cho cả tenant.',
    'Nhân viên Blockbrain tạo bản ghi tenant khi cấp phát khách hàng mới.',
  ],
  appIssues: [
    ['Migration phá hủy trỏ vào database dùng chung', 'Database được cấp lúc chạy, nên một migration sai phạm vào dữ liệu khách hàng và không có đường lùi.', 'Không bao giờ trỏ migration phá hủy vào database dùng chung. Quy tắc atrio-v1-safety của repo nêu đích danh tenants và knowledge-service ở điểm này.'],
    ['Thiết lập đọc quá nhiều lần', 'Mỗi lượt agent đều đọc guardrail, nên tải dồn vào đây.', 'Nhớ tạm ở phía gọi với thời gian sống ngắn, và xóa khi thiết lập đổi.'],
    ['Thiết lập mới không có giá trị mặc định', 'Thêm một thiết lập mà tenant cũ chưa có giá trị thì đường đọc hỏng.', 'Luôn có giá trị mặc định an toàn ở phía đọc, đừng dựa vào việc mọi hàng đã được lấp đầy.'],
  ],
  appIo: {
    in: [['Yêu cầu đọc thiết lập', 'Từ agent và từ mặt tiền'], ['Thay đổi thiết lập', 'Từ quản trị tổ chức hoặc nhân viên']],
    out: [['Thiết lập guardrail và mô hình', 'Agent đọc trước khi trả lời'], ['Bản ghi tenant', 'Dùng chung cho cả sản phẩm']],
    examples: [
      { title: 'Đọc thiết lập guardrail của một tổ chức', in: 'GET /api/v1/guardrail-settings\nX-Tenant: tnt_7a3c', out: '{ "blockedTopics": ["thông tin cá nhân"], "maxAnswerTokens": 1200, "requireCitations": true }' },
    ],
  },
  introOverview: '<b>tenants</b> giữ bản ghi tenant chuẩn và những thiết lập mà sản phẩm đọc khi chạy: guardrail, thiết lập mô hình và embedding, chính sách phiên. Kiến trúc của nó soi gương knowledge-service: Hono, Drizzle, Postgres, mẫu một database mỗi tenant.',
  introProblem: 'Mỗi tổ chức muốn trợ lý của mình cư xử hơi khác: cấm chủ đề nào, dùng mô hình nào, trả lời dài bao nhiêu, có bắt buộc trích dẫn không. Những lựa chọn đó phải nằm ở một chỗ mà agent đọc được nhanh và quản trị sửa được.',
  introNotThis: 'nó không quyết tenant nào tồn tại hay đang ở trạng thái nào, đó là việc của tenancy.',
  introArch: 'Hono trên Bun với Drizzle và Postgres, cổng 4061. Dùng OpenFGA cho phân quyền và NATS cho sự kiện. Bề mặt chia ba: đường của khách hàng, đường <code>/api/v1/staff/…</code> cho nhân viên Blockbrain, và đường <code>/api/v1/internal/…</code> cho máy gọi máy.',
  introScale: 'Đây là một trong những service bị đọc nhiều nhất, vì mỗi lượt agent đều cần guardrail và thiết lập mô hình. Cách đúng là nhớ tạm ở phía gọi chứ không phải mở rộng vô hạn ở đây. Rủi ro nghiêm trọng hơn là việc cấp database lúc chạy: nhầm một migration là mất dữ liệu khách hàng.',
  introStatus: 'Service đang chạy. Bối cảnh tenancy mới hơn sở hữu câu hỏi tenant nào tồn tại, còn tenants giữ bản ghi chuẩn và các thiết lập sản phẩm, nên hai service này bổ sung chứ không thay thế nhau.',
});
