/* ======================================================================
   HỆ THỐNG: dmz-connectors: đầu nối Rust tới hệ thống của khách
   File do docs/simulation/gen.mjs sinh ra từ docs/simulation/specs/dmz-connectors.mjs. Sửa ở spec, đừng sửa ở đây.

   MỌI CON SỐ LÀ GIẢ ĐỊNH, KHÔNG PHẢI SỐ ĐO.
   ====================================================================== */
const SYS = {
  key: 'dmz-connectors',
  group: 'Kết nối hệ thống khách hàng',
  title: 'dmz-connectors: đầu nối Rust tới hệ thống của khách',
  subject: 'các máy chủ MCP viết bằng Rust, chạy trong vùng cách ly, không giữ bí mật của khách',
  stackLine: 'Rust, MCP, Squid, Envoy',
  introTitle: 'dmz-connectors: đầu nối Rust tới hệ thống của khách',
  statusNote: 'Trang này vẽ bên trong dmz-connectors, một service đang chạy trong repo. Hình dạng đọc ra từ mã nguồn, nhưng mọi con số là giả định, không phải số đo.',
  order: ['caller', 'http', 'auth', 'app', 'out', 'obs'],
  params: { rps: 25 },
  rpsMax: 4000,
  camera: { pos: [-2, 86, 164], target: [-2, 2, 0] },
  x: { caller: -70, http: -38, auth: -24, app: 8, out: 52, obs: 52 },
  lanes: null,
  flow: () => ({"badReq":0,"unauth":0,"denied":0,"work":0,"cap":0,"util":0,"pods":0,"dbQ":0,"dbCap":0,"dbOver":0,"evts":0,"calls":0,"outFail":0,"logLines":0}),
  scaleText: (r) => `Mỗi hạt ≈ ${fmt(Math.max(1, P.rps / spawnRate()))} lời gọi. Trang này vẽ BÊN TRONG một service, nên không chia làn theo tenant.`,
  defaultStory: (r) => `<p><b class="ok">Service theo kịp tải.</b> ${fmt(r.inn)} lời gọi/giây vào, ${fmt(r.work)} đơn vị việc/giây chạy trên ${nf.format(r.pods)} bản chạy (mức dùng ${Math.round(r.util * 100)}%), sinh ra ${fmt(r.dbQ)} truy vấn và ${fmt(r.calls)} lời gọi ra mỗi giây. Độ trễ xếp hàng: ${fmtWait(r.wait)}.</p>`,
  text: {
    LEAD: 'Bên trong <b>dmz-connectors</b>: các máy chủ MCP nhỏ viết bằng Rust, cho agent dùng được hệ thống của khách khi hệ thống đó không có máy chủ MCP riêng. Chạy trong namespace <code>dmz-connectors</code> bị tường ngăn, <b>không giữ bí mật nào của khách khi nghỉ</b>, và xin thông tin đăng nhập theo từng lời gọi từ integrations. <b>Mọi con số là giả định, chưa đo.</b>',
    LOAD_TITLE: 'Tải vào service',
    LOAD_LABEL: 'Lời gọi mỗi giây',
    STATS_TITLE: 'Toàn service (mỗi giây)',
    IN_LABEL: 'Lời gọi vào',
    INTRO_SUB: 'Mô phỏng nội bộ · đang phát triển · Rust, MCP, Squid, Envoy',
    LEGEND: '<span><i class="dot" style="background:#38bdf8"></i>lời gọi thường</span><span><i class="dot" style="background:#ef4444"></i>bị chặn hoặc hỏng</span><span><i class="dot" style="background:#a78bfa"></i>trả từ bộ nhớ tạm</span><span><i class="dot" style="background:#22c55e"></i>sự kiện và log</span>',
  },
  rules: [
    'Chỉ sửa trong docs/simulation/specs/dmz-connectors.mjs rồi sinh lại. File trong systems/dmz-connectors/ do gen.mjs sinh ra, sửa tay sẽ bị ghi đè.',
    'Sửa xong chạy: node docs/simulation/gen.mjs dmz-connectors && node docs/simulation/build.mjs --only dmz-connectors && node docs/simulation/verify.mjs dmz-connectors',
    'Trang này vẽ BÊN TRONG service dmz-connectors như mã nguồn hiện có. Không thêm thành phần repo không có. Phần nào là đề xuất thì ghi rõ là đề xuất.',
    'Mọi con số sức xử lý là giả định. Không bịa benchmark hay sự cố. Dữ liệu ví dụ là giả lập, dùng tên miền .example.',
    'Không đưa secret, tên miền nội bộ hay dữ liệu thật của tenant vào file.',
    'Tiếng Việt, câu ngắn. Không dùng gạch ngang dài hay dấu chấm phẩy làm dấu ngăn câu.',
  ],
};
