/* ======================================================================
   HỆ THỐNG: Nền tảng botticelli: toàn bộ hệ thống trong một repo
   File do docs/simulation/gen.mjs sinh ra từ docs/simulation/specs/platform.mjs. Sửa ở spec, đừng sửa ở đây.

   MỌI CON SỐ LÀ GIẢ ĐỊNH, KHÔNG PHẢI SỐ ĐO.
   ====================================================================== */
const SYS = {
  key: 'platform',
  group: 'Toàn hệ thống',
  title: 'Nền tảng botticelli: toàn bộ hệ thống trong một repo',
  subject: 'nền tảng chat lấy agent làm trung tâm cho doanh nghiệp, gồm Atrio (phiên bản 2) và hệ thống v1 chạy chung một repo',
  stackLine: 'Bun, Hono, Postgres, NATS, OpenFGA, LiteLLM',
  introTitle: 'Nền tảng botticelli: một repo, hai thế hệ, khoảng bốn mươi service',
  statusNote: 'Trang này vẽ hệ thống đang chạy, nhưng mức chi tiết là mức kiến trúc. Mọi con số là giả định, không phải số đo.',
  order: ['client', 'edge', 'identity', 'tenancy', 'authz', 'workspace', 'agent', 'knowledge', 'genai', 'automation', 'integrations', 'data', 'governance', 'v1', 'obs'],
  params: { rps: 500, tenants: 735, hot: 0 },
  rpsMax: 50000,
  camera: { pos: [-4, 104, 190], target: [-4, 2, 0] },
  x: { client: -96, edge: -80, identity: -64, tenancy: -50, authz: -36, workspace: -18, agent: 2, knowledge: 24, genai: 46, automation: 2, integrations: 26, data: 10, governance: 34, v1: -40, obs: 56 },
  lanes: { max: 8, hot: true, countOf: () => P.tenants, barX: () => X.agent },
  flow: () => ({"unauth":0,"tenantMiss":0,"denied":0,"cached":0,"hotShare":0,"agentTurns":0,"toolCalls":0,"kbQ":0,"llmFail":0,"auto":0,"conn":0,"evts":0,"audited":0,"v1":0,"v1Lookups":0,"dbQ":0,"dbCap":0,"dbOver":0,"logLines":0,"pods":0,"cap":0,"util":0}),
  scaleText: (r) => `Mỗi hạt ≈ ${fmt(Math.max(1, P.rps / spawnRate()))} request. Vẽ ${V} làn đại diện cho ${nf.format(P.tenants)} tenant, làn ngoài cùng là tenant ồn ào.`,
  defaultStory: (r) => `<p><b class="ok">Nền tảng theo kịp tải.</b> ${fmt(r.inn)} request/giây từ ${nf.format(P.tenants)} tenant. ${fmt(r.v1)}/giây vẫn do phiên bản 1 phục vụ, ${fmt(r.agentTurns)} lượt agent/giây chạy trên ${nf.format(r.pods)} bản mastra-operators, sinh ra ${fmt(r.kbQ)} lượt tra tri thức và ${fmt(r.llm)} lượt gọi mô hình mỗi giây. Độ trễ xếp hàng: ${fmtWait(r.wait)}.</p>`,
  text: {
    LEAD: 'Đường đi của một request qua cả nền tảng: biên → danh tính → tenant → quyền → workspace → bộ chạy agent → tri thức → mô hình. <b>Một cụm phục vụ rất nhiều tenant.</b> Tính toán dùng chung, dữ liệu tách riêng. <b>Hai thế hệ chạy song song: Atrio (phiên bản 2) và v1 (blocky), v1 vẫn đang phục vụ khách hàng thật. Mọi con số dưới đây là giả định, chưa đo.</b>',
    LOAD_TITLE: 'Tải vào nền tảng',
    LOAD_LABEL: 'Request mỗi giây (mọi tenant)',
    STATS_TITLE: 'Toàn nền tảng (mỗi giây)',
    IN_LABEL: 'Request vào',
    INTRO_SUB: 'Mô phỏng nội bộ · hệ thống đang chạy · Bun, Hono, Postgres với pgvector, NATS, OpenFGA, Zitadel, LiteLLM, Restate, Kubernetes',
    LEGEND: '<span><i class="dot" style="background:#38bdf8"></i>request thường</span><span><i class="dot" style="background:#f97316"></i>có gọi mô hình</span><span><i class="dot" style="background:#ef4444"></i>bị chặn hoặc hỏng</span><span><i class="dot" style="background:#a78bfa"></i>trả từ bộ nhớ tạm</span><span><i class="dot" style="background:#22c55e"></i>sự kiện và log</span>',
  },
  rules: [
    'Chỉ sửa trong thư mục của module, và thực chất là sửa trong docs/simulation/specs/_platform-*.mjs rồi sinh lại. File trong systems/platform/ do gen.mjs sinh ra, sửa tay sẽ bị ghi đè.',
    'Không sửa trực tiếp docs/simulation-3d.html (file sinh ra). Sửa xong chạy: node docs/simulation/gen.mjs platform && node docs/simulation/build.mjs --only platform',
    'Trang này vẽ hệ thống ĐANG CHẠY trong repo. Không thêm service repo không có. Phần nào mới là đề xuất thì phải ghi rõ là đề xuất.',
    'Mọi con số sức xử lý và lưu lượng là giả định. Không bịa benchmark, khách hàng hay sự cố. Dữ liệu ví dụ là giả lập, dùng tên miền .example.',
    'Không đưa secret, tên miền nội bộ hay dữ liệu thật của tenant vào file.',
    'Nội dung viết bằng tiếng Việt, câu ngắn. Không dùng gạch ngang dài hay dấu chấm phẩy làm dấu ngăn câu.',
    'Không đổi tên hoặc bỏ trường của dòng chảy f mà module khác đang đọc nếu chưa hỏi.',
  ],
};
