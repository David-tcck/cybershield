/* ======================================================================
   HỆ THỐNG: Blockbrain v1 (blocky) trên một cụm Kubernetes
   File này là phần RIÊNG của hệ thống. Kit (docs/simulation/kit/) đọc nó qua SYS
   và không biết gì về blocky.

   MỌI CON SỐ LÀ GIẢ ĐỊNH. Repo không chứa số đo throughput, độ trễ hay kích thước pool.
   ====================================================================== */
const SYS = {
  key: 'v1-blocky',
  group: 'Nền tảng phiên bản 1',
  title: 'Blockbrain v1 (blocky) trên một cụm Kubernetes',
  subject: 'backend v1 của nền tảng chatbot doanh nghiệp gắn knowledge base, chạy nhiều tenant trên một cụm Kubernetes',
  stackLine: 'FastAPI, MongoDB, PostgreSQL, LiteLLM',
  introTitle: 'Blockbrain v1 (blocky) trên một cụm Kubernetes: kiến trúc hiện tại và các nút thắt',
  statusNote: 'blocky là hệ thống v1 đang được rút ruột dần sang các service riêng. Mọi con số ở đây là giả định, không phải số đo.',
  order: ['client', 'ingress', 'tyk', 'auth', 'tenant', 'blocky', 'mongo', 'postgres', 'litellm', 'textract', 'telemetry'],
  params: { rps: 400, tenants: 735, hot: 0 },
  rpsMax: 50000,
  camera: { pos: [-6, 96, 172], target: [-6, 2, 0] },
  x: { client: -88, ingress: -70, tyk: -56, auth: -42, tenant: -28, blocky: -6, mongo: 22, pg: 42, llm: 64, tex: -28, tel: 10 },
  lanes: { max: 8, hot: true, countOf: () => P.tenants, barX: () => X.blocky },
  // Trường riêng của dòng chảy f, ngoài các trường chung kit đã đặt.
  flow: () => ({ unauth: 0, tenantMiss: 0, cached: 0, hotShare: 0, llmFail: 0, ingest: 0, logLines: 0, mongoQ: 0, pgQ: 0, cap: 0 }),
  scaleText: (r) => `Mỗi hạt ≈ ${fmt(Math.max(1, P.rps / spawnRate()))} request. Vẽ ${V} làn đại diện cho ${nf.format(P.tenants)} tenant; làn ngoài cùng là tenant ồn ào.`,
  defaultStory: (r) => `<p><b class="ok">Cụm theo kịp tải.</b> ${fmt(r.inn)} request/giây từ ${nf.format(P.tenants)} tenant dùng chung ${r.pods} pod blocky. ${fmt(r.cached)}/giây trả từ cache, phần còn lại xuống Mongo (một database mỗi tenant) và Postgres (một schema mỗi tenant). Độ trễ xếp hàng: ${fmtWait(r.wait)}.</p>`,
  text: {
    LEAD: 'Đường đi của một request qua một cụm: Ingress → Tyk → Zitadel → phân giải tenant → pod blocky → MongoDB và PostgreSQL → LiteLLM. <b>Một cụm phục vụ rất nhiều tenant, không phải một.</b> Tính toán dùng chung, dữ liệu tách riêng. <b>blocky đang deprecated và được rút ruột dần sang các service riêng. Mọi con số dưới đây là giả định, chưa đo.</b>',
    LOAD_TITLE: 'Tải vào cụm',
    LOAD_LABEL: 'Request mỗi giây (mọi tenant)',
    STATS_TITLE: 'Toàn cụm (mỗi giây)',
    IN_LABEL: 'Request vào',
    INTRO_SUB: 'Mô phỏng nội bộ · hệ thống đang chạy · Python FastAPI, MongoDB, PostgreSQL với pgvector, Redis, LiteLLM, Kubernetes',
    LEGEND: '<span><i class="dot" style="background:#38bdf8"></i>request thường</span><span><i class="dot" style="background:#f97316"></i>có gọi LLM</span><span><i class="dot" style="background:#ef4444"></i>bị chặn hoặc hỏng</span><span><i class="dot" style="background:#a78bfa"></i>trả từ cache</span><span><i class="dot" style="background:#22c55e"></i>dòng log đi ra Alloy</span>',
  },
  rules: [
    'Chỉ sửa trong thư mục của module. Cần sửa kit/, systems/v1-blocky/system.js, build.mjs hoặc module khác thì dừng lại, nói rõ lý do, chờ đồng ý.',
    'Không sửa trực tiếp docs/simulation-3d/v1-blocky.html (file sinh ra). Sửa xong chạy: node docs/simulation/build.mjs --only v1-blocky',
    'Mô phỏng này vẽ hệ thống ĐANG CHẠY: Kubernetes, Cloudflare, Tyk, Zitadel, blocky, MongoDB, PostgreSQL, Redis, LiteLLM, textract, Alloy, Loki, Grafana. Không thêm thành phần repo không có. Phần nào mới là đề xuất thì phải ghi rõ là đề xuất.',
    'Mọi con số sức xử lý và lưu lượng là giả định. Không bịa benchmark hay sự cố. Dữ liệu ví dụ là giả lập. Không đưa secret, tên miền nội bộ hay dữ liệu thật của tenant vào file.',
    'Mỗi số liệu và mỗi ví dụ phải nói rõ thuộc tenant nào. Không đưa user_email vào ví dụ. Dữ liệu của STACKIT không rời STACKIT.',
    'Nội dung và giao diện viết bằng tiếng Việt. Màu dùng biến CSS để đúng ở cả giao diện sáng và tối. Không dùng gạch dài hay chấm phẩy làm dấu ngăn câu.',
    'Không đổi tên hoặc bỏ trường của dòng chảy f mà module khác đang đọc nếu chưa hỏi.',
  ],
};
// Tỉ lệ dùng chung giữa vài module của hệ thống này (giả định).
const RATE = { unauth: 0.02, tenantMiss: 0.001 };
