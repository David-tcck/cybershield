/* ======================================================================
   HỆ THỐNG: integrations: SSO, OAuth, danh mục công cụ, SCIM
   File do docs/simulation/gen.mjs sinh ra từ docs/simulation/specs/integrations.mjs. Sửa ở spec, đừng sửa ở đây.

   MỌI CON SỐ LÀ GIẢ ĐỊNH, KHÔNG PHẢI SỐ ĐO.
   ====================================================================== */
const SYS = {
  key: 'integrations',
  group: 'Quản trị và tuân thủ',
  title: 'integrations: SSO, OAuth, danh mục công cụ, SCIM',
  subject: 'service ôm nhiều việc nhất của Atrio: SSO, OAuth qua Nango, danh mục công cụ, kho thông tin đăng nhập, cấp phát tenant, quyền lợi và SCIM',
  stackLine: 'Hono, Postgres, MongoDB, Nango, OpenFGA',
  introTitle: 'integrations: SSO, OAuth, danh mục công cụ, SCIM',
  statusNote: 'Trang này vẽ bên trong integrations, một service đang chạy trong repo. Hình dạng đọc ra từ mã nguồn, nhưng mọi con số là giả định, không phải số đo.',
  order: ['caller', 'http', 'auth', 'authz', 'app', 'store', 'bus', 'out', 'obs'],
  params: { rps: 140 },
  rpsMax: 15000,
  camera: { pos: [-2, 86, 164], target: [-2, 2, 0] },
  x: { caller: -70, http: -38, auth: -24, authz: -10, app: 8, store: 30, bus: 30, out: 52, obs: 52 },
  lanes: null,
  flow: () => ({"badReq":0,"unauth":0,"denied":0,"work":0,"cap":0,"util":0,"pods":0,"dbQ":0,"dbCap":0,"dbOver":0,"evts":0,"calls":0,"outFail":0,"logLines":0}),
  scaleText: (r) => `Mỗi hạt ≈ ${fmt(Math.max(1, P.rps / spawnRate()))} lời gọi. Trang này vẽ BÊN TRONG một service, nên không chia làn theo tenant.`,
  defaultStory: (r) => `<p><b class="ok">Service theo kịp tải.</b> ${fmt(r.inn)} lời gọi/giây vào, ${fmt(r.work)} đơn vị việc/giây chạy trên ${nf.format(r.pods)} bản chạy (mức dùng ${Math.round(r.util * 100)}%), sinh ra ${fmt(r.dbQ)} truy vấn và ${fmt(r.calls)} lời gọi ra mỗi giây. Độ trễ xếp hàng: ${fmtWait(r.wait)}.</p>`,
  text: {
    LEAD: 'Bên trong <b>integrations</b>: SSO, OAuth qua Nango, danh mục công cụ và năng lực, OAuth cho MCP, kho thông tin đăng nhập, cấp phát tenant, quyền lợi và SCIM. Repo có mục tiêu đã chốt là <b>không thêm trách nhiệm mới</b> vào đây. <b>Mọi con số là giả định, chưa đo.</b>',
    LOAD_TITLE: 'Tải vào service',
    LOAD_LABEL: 'Lời gọi mỗi giây',
    STATS_TITLE: 'Toàn service (mỗi giây)',
    IN_LABEL: 'Lời gọi vào',
    INTRO_SUB: 'Mô phỏng nội bộ · service đang chạy · Hono trên Bun, PostgreSQL, MongoDB, Nango, OpenFGA, NATS',
    LEGEND: '<span><i class="dot" style="background:#38bdf8"></i>lời gọi thường</span><span><i class="dot" style="background:#ef4444"></i>bị chặn hoặc hỏng</span><span><i class="dot" style="background:#a78bfa"></i>trả từ bộ nhớ tạm</span><span><i class="dot" style="background:#22c55e"></i>sự kiện và log</span>',
  },
  rules: [
    'Chỉ sửa trong docs/simulation/specs/integrations.mjs rồi sinh lại. File trong systems/integrations/ do gen.mjs sinh ra, sửa tay sẽ bị ghi đè.',
    'Sửa xong chạy: node docs/simulation/gen.mjs integrations && node docs/simulation/build.mjs --only integrations && node docs/simulation/verify.mjs integrations',
    'Trang này vẽ BÊN TRONG service integrations như mã nguồn hiện có. Không thêm thành phần repo không có. Phần nào là đề xuất thì ghi rõ là đề xuất.',
    'Mọi con số sức xử lý là giả định. Không bịa benchmark hay sự cố. Dữ liệu ví dụ là giả lập, dùng tên miền .example.',
    'Không đưa secret, tên miền nội bộ hay dữ liệu thật của tenant vào file.',
    'Tiếng Việt, câu ngắn. Không dùng gạch ngang dài hay dấu chấm phẩy làm dấu ngăn câu.',
  ],
};
