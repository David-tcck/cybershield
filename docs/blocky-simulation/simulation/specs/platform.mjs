import { modules as m1 } from './_platform-modules.mjs';
import { modules as m2 } from './_platform-modules-2.mjs';
import { modules as m3 } from './_platform-modules-3.mjs';
import { MODELS, UIS, STATS, CONTROLS } from './_platform-model.mjs';
import { intro } from './_platform-intro.mjs';
import { context } from './_platform-context.mjs';

const modules = [...m1, ...m2, ...m3].map((m) => ({
  ...m, model: MODELS[m.key], ui: UIS[m.key], stats: STATS[m.key], controls: CONTROLS[m.key],
}));

export default {
  key: 'platform',
  group: 'Toàn hệ thống',
  title: 'Nền tảng botticelli: toàn bộ hệ thống trong một repo',
  subject: 'nền tảng chat lấy agent làm trung tâm cho doanh nghiệp, gồm Atrio (phiên bản 2) và hệ thống v1 chạy chung một repo',
  stackLine: 'Bun, Hono, Postgres, NATS, OpenFGA, LiteLLM',
  introTitle: 'Nền tảng botticelli: một repo, hai thế hệ, khoảng bốn mươi service',
  statusNote: 'Trang này vẽ hệ thống đang chạy, nhưng mức chi tiết là mức kiến trúc. Mọi con số là giả định, không phải số đo.',
  lead: 'Đường đi của một request qua cả nền tảng: biên → danh tính → tenant → quyền → workspace → bộ chạy agent → tri thức → mô hình. <b>Một cụm phục vụ rất nhiều tenant.</b> Tính toán dùng chung, dữ liệu tách riêng. <b>Hai thế hệ chạy song song: Atrio (phiên bản 2) và v1 (blocky), v1 vẫn đang phục vụ khách hàng thật. Mọi con số dưới đây là giả định, chưa đo.</b>',
  statsTitle: 'Toàn nền tảng (mỗi giây)',
  legend: '<span><i class="dot" style="background:#38bdf8"></i>request thường</span><span><i class="dot" style="background:#f97316"></i>có gọi mô hình</span><span><i class="dot" style="background:#ef4444"></i>bị chặn hoặc hỏng</span><span><i class="dot" style="background:#a78bfa"></i>trả từ bộ nhớ tạm</span><span><i class="dot" style="background:#22c55e"></i>sự kiện và log</span>',
  introSub: 'Mô phỏng nội bộ · hệ thống đang chạy · Bun, Hono, Postgres với pgvector, NATS, OpenFGA, Zitadel, LiteLLM, Restate, Kubernetes',
  load: { rps: 500, max: 50000, title: 'Tải vào nền tảng', label: 'Request mỗi giây (mọi tenant)', inLabel: 'Request vào' },
  params: { tenants: 735, hot: 0 },
  camera: { pos: [-4, 104, 190], target: [-4, 2, 0] },
  extraX: {},
  lanes: '{ max: 8, hot: true, countOf: () => P.tenants, barX: () => X.agent }',
  flowFields: { unauth: 0, tenantMiss: 0, denied: 0, cached: 0, hotShare: 0, agentTurns: 0, toolCalls: 0, kbQ: 0, llmFail: 0, auto: 0, conn: 0, evts: 0, audited: 0, v1: 0, v1Lookups: 0, dbQ: 0, dbCap: 0, dbOver: 0, logLines: 0, pods: 0, cap: 0, util: 0 },
  scaleText: "`Mỗi hạt ≈ ${fmt(Math.max(1, P.rps / spawnRate()))} request. Vẽ ${V} làn đại diện cho ${nf.format(P.tenants)} tenant, làn ngoài cùng là tenant ồn ào.`",
  defaultStory: "`<p><b class=\"ok\">Nền tảng theo kịp tải.</b> ${fmt(r.inn)} request/giây từ ${nf.format(P.tenants)} tenant. ${fmt(r.v1)}/giây vẫn do phiên bản 1 phục vụ, ${fmt(r.agentTurns)} lượt agent/giây chạy trên ${nf.format(r.pods)} bản mastra-operators, sinh ra ${fmt(r.kbQ)} lượt tra tri thức và ${fmt(r.llm)} lượt gọi mô hình mỗi giây. Độ trễ xếp hàng: ${fmtWait(r.wait)}.</p>`",
  modules,
  spawn: `/* ---------- Cách sinh hạt: một request đi từ mặt tiền sang phải qua cả nền tảng ---------- */
function spawnRequest() {
  const s = S.r;
  const lane = pickLane(), z = laneZ[lane] ?? 0;
  const from = v(X.client, (Math.random() - .5) * 4, z + (Math.random() - .5) * 3);
  // Một phần lưu lượng rẽ xuống phiên bản 1 và kết thúc ở đó.
  if (Math.random() < share(s.v1, s.inn)) return spawn([from, v(X.v1 - 10, 0, 28), v(X.v1, 0, 28)], 'ok', lane);
  const edge = v(X.edge, 0, z);
  if (Math.random() < share(s.blocked, s.inn)) return spawn([from, edge, v(X.edge + 3, -10 - Math.random() * 4, z)], 'rej', lane);
  const idn = v(X.identity, 0, z), ten = v(X.tenancy, 0, z), az = v(X.authz, 0, z);
  if (Math.random() < share(s.unauth, s.inn)) return spawn([from, edge, idn, v(X.identity + 3, -10 - Math.random() * 4, z)], 'rej', lane);
  if (Math.random() < share(s.denied + s.tenantMiss, s.inn)) return spawn([from, edge, idn, ten, az, v(X.authz + 3, -10 - Math.random() * 4, z)], 'rej', lane);
  const ws = v(X.workspace, 0, z), ag = v(X.agent, 0, z);
  // Trả từ bộ nhớ tạm ở lớp sản phẩm, không chạm bộ chạy agent.
  if (Math.random() < share(s.cached, s.inn)) return spawn([from, edge, idn, ten, az, ws, v(X.workspace, 14, z)], 'cache', lane);
  // Hỏng vì bộ chạy agent quá tải hoặc phụ thuộc chết.
  if (Math.random() < share(s.failed, s.inn)) return spawn([from, edge, idn, ten, az, ws, ag, v(X.agent + 4, -11 - Math.random() * 4, z)], 'rej', lane, [6]);
  const path = [from, edge, idn, ten, az, ws, ag];
  const usesKb = Math.random() < share(s.kbQ, Math.max(1, s.agentTurns) * 2.4);
  if (usesKb) path.push(v(X.knowledge, 0, z));
  const usesLlm = Math.random() < share(s.llm, Math.max(1, s.agentTurns) * 1.6);
  if (usesLlm) path.push(v(X.genai, 0, z));
  spawn(path, usesLlm ? 'llm' : 'ok', lane, [6]);
  // Nhánh phụ: sự kiện đi xuống nền móng dữ liệu rồi sang tuân thủ, và log đi ra lớp quan sát.
  if (Math.random() < 0.3) setTimeout(() => spawn([v(X.agent, -1, z), v(X.data, -6, -30), v(X.governance, -6, -30)], 'write', lane), 600);
  if (Math.random() < 0.2) setTimeout(() => spawn([v(X.agent, -1, z), v(X.obs - 14, -6, -30), v(X.obs, -6, -30)], 'write', lane), 900);
  // Nhánh phụ: công cụ của agent gọi ra hệ thống bên ngoài.
  if (usesKb && Math.random() < 0.18) setTimeout(() => spawn([v(X.agent, 1, z), v(X.automation, 0, 28), v(X.integrations, 0, 28)], 'ok', lane), 500);
}`,
  scenarios: [
    ['normal', 'Ngày thường, cả hai thế hệ cùng chạy', {}],
    ['peak', 'Cao điểm giờ hành chính, chưa co giãn', { rps: 2400 }],
    ['scaled', 'Cao điểm, đã bật tự co giãn', { rps: 2400, auto: true }],
    ['noisy', 'Một tenant ồn ào chiếm 65% lưu lượng', { rps: 1600, hot: 65 }],
    ['fga', 'Service mới chưa có trong danh sách cho phép của OpenFGA', { rps: 900, fgaUp: false }],
    ['llmdown', 'LiteLLM sự cố, mọi tính năng AI dừng', { rps: 900, litellmUp: false }],
    ['dbout', 'Pool kết nối database cạn', { rps: 1800, dbPool: 20 }],
    ['cutover', 'Đã chuyển phần lớn lưu lượng sang Atrio', { rps: 1400, v1Share: 5 }],
  ],
  intro,
  context,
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
