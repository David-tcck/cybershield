/* ======================================================================
   HỆ THỐNG: render-service: dựng video ngắn từ bố cục đã duyệt
   File do docs/simulation/gen.mjs sinh ra từ docs/simulation/specs/render-service.mjs. Sửa ở spec, đừng sửa ở đây.

   MỌI CON SỐ LÀ GIẢ ĐỊNH, KHÔNG PHẢI SỐ ĐO.
   ====================================================================== */
const SYS = {
  key: 'render-service',
  group: 'Tài liệu và nội dung',
  title: 'render-service: dựng video ngắn từ bố cục đã duyệt',
  subject: 'service dựng video MP4 ngắn từ các bố cục Remotion đã soạn và đã duyệt trước',
  stackLine: 'Remotion, Redis, media-server',
  introTitle: 'render-service: dựng video ngắn từ bố cục đã duyệt',
  statusNote: 'Trang này vẽ bên trong render-service, một service đang chạy trong repo. Hình dạng đọc ra từ mã nguồn, nhưng mọi con số là giả định, không phải số đo.',
  order: ['caller', 'http', 'auth', 'app', 'store', 'out', 'obs'],
  params: { rps: 2 },
  rpsMax: 600,
  camera: { pos: [-2, 86, 164], target: [-2, 2, 0] },
  x: { caller: -70, http: -38, auth: -24, app: 8, store: 30, out: 52, obs: 52 },
  lanes: null,
  flow: () => ({"badReq":0,"unauth":0,"denied":0,"work":0,"cap":0,"util":0,"pods":0,"dbQ":0,"dbCap":0,"dbOver":0,"evts":0,"calls":0,"outFail":0,"logLines":0}),
  scaleText: (r) => `Mỗi hạt ≈ ${fmt(Math.max(1, P.rps / spawnRate()))} lời gọi. Trang này vẽ BÊN TRONG một service, nên không chia làn theo tenant.`,
  defaultStory: (r) => `<p><b class="ok">Service theo kịp tải.</b> ${fmt(r.inn)} lời gọi/giây vào, ${fmt(r.work)} đơn vị việc/giây chạy trên ${nf.format(r.pods)} bản chạy (mức dùng ${Math.round(r.util * 100)}%), sinh ra ${fmt(r.dbQ)} truy vấn và ${fmt(r.calls)} lời gọi ra mỗi giây. Độ trễ xếp hàng: ${fmtWait(r.wait)}.</p>`,
  text: {
    LEAD: 'Bên trong <b>render-service</b>: dựng video MP4 ngắn (H.264, 1080p, 10 tới 30 giây) từ các bố cục <b>Remotion đã soạn và đã duyệt trước</b>. Bố cục chỉ nhận tham số là dữ liệu JSON có kiểu. <b>Không bao giờ chạy mã do LLM hay người dùng đưa vào.</b> <b>Mọi con số là giả định, chưa đo.</b>',
    LOAD_TITLE: 'Tải vào service',
    LOAD_LABEL: 'Lời gọi mỗi giây',
    STATS_TITLE: 'Toàn service (mỗi giây)',
    IN_LABEL: 'Lời gọi vào',
    INTRO_SUB: 'Mô phỏng nội bộ · bản thử giai đoạn 1 · Remotion, Redis, media-server',
    LEGEND: '<span><i class="dot" style="background:#38bdf8"></i>lời gọi thường</span><span><i class="dot" style="background:#ef4444"></i>bị chặn hoặc hỏng</span><span><i class="dot" style="background:#a78bfa"></i>trả từ bộ nhớ tạm</span><span><i class="dot" style="background:#22c55e"></i>sự kiện và log</span>',
  },
  rules: [
    'Chỉ sửa trong docs/simulation/specs/render-service.mjs rồi sinh lại. File trong systems/render-service/ do gen.mjs sinh ra, sửa tay sẽ bị ghi đè.',
    'Sửa xong chạy: node docs/simulation/gen.mjs render-service && node docs/simulation/build.mjs --only render-service && node docs/simulation/verify.mjs render-service',
    'Trang này vẽ BÊN TRONG service render-service như mã nguồn hiện có. Không thêm thành phần repo không có. Phần nào là đề xuất thì ghi rõ là đề xuất.',
    'Mọi con số sức xử lý là giả định. Không bịa benchmark hay sự cố. Dữ liệu ví dụ là giả lập, dùng tên miền .example.',
    'Không đưa secret, tên miền nội bộ hay dữ liệu thật của tenant vào file.',
    'Tiếng Việt, câu ngắn. Không dùng gạch ngang dài hay dấu chấm phẩy làm dấu ngăn câu.',
  ],
};
