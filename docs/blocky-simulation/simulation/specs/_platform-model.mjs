// Phần mô hình số của trang nền tảng: mỗi khóa là nội dung model.js / ui.js của một khối.
// MỌI HẰNG SỐ Ở ĐÂY LÀ GIẢ ĐỊNH. Repo không chứa số đo throughput, độ trễ hay kích thước pool.
export const MODELS = {
  client: `// Chia lưu lượng: một phần vẫn do phiên bản 1 phục vụ. GIẢ ĐỊNH về tỉ lệ.
Object.assign(P, { v1Share: 35 });
STAGES.push((f) => {
  f.hotShare = (P.hot || 0) / 100;
  f.v1 = f.inn * (P.v1Share / 100);
  f.rest = f.inn - f.v1;            // phần còn lại đi vào nền tảng phiên bản 2
});`,
  edge: `// Giới hạn tốc độ ở biên và quota theo tenant. GIẢ ĐỊNH: ngưỡng và tỉ lệ.
Object.assign(P, { edgeLimit: 2600, quotaOn: true });
STAGES.push((f) => {
  const over = Math.max(0, f.rest - P.edgeLimit);
  const quota = P.quotaOn ? f.rest * f.hotShare * 0.45 : 0;   // phần của tenant ồn ào bị quota cắt
  f.blocked = over + quota;
  f.rest = Math.max(0, f.rest - f.blocked);
});`,
  identity: `// Token hỏng hoặc hết hạn. GIẢ ĐỊNH: 2% lưu lượng.
Object.assign(P, { authFail: 2 });
STAGES.push((f) => {
  f.unauth = f.rest * (P.authFail / 100);
  f.rest = Math.max(0, f.rest - f.unauth);
});`,
  tenancy: `// Không phân giải được tenant. GIẢ ĐỊNH: 0,1% lưu lượng.
STAGES.push((f) => {
  f.tenantMiss = f.rest * 0.001;
  f.rest = Math.max(0, f.rest - f.tenantMiss);
});`,
  authz: `// Bị từ chối quyền, và độ trễ khi OpenFGA không với tới được. GIẢ ĐỊNH toàn bộ.
Object.assign(P, { fgaUp: true, denyRate: 3 });
STAGES.push((f) => {
  f.denied = f.rest * (P.denyRate / 100);
  f.rest = Math.max(0, f.rest - f.denied);
  if (!P.fgaUp) { f.failed += f.rest; f.wait += 10; f.rest = 0; }   // chặn mặc định: gói tin bị thả, hiện ra thành timeout 10 giây
});`,
  workspace: `// Một phần yêu cầu trả được từ bộ nhớ tạm, không xuống database. GIẢ ĐỊNH: 22%.
STAGES.push((f) => { f.cached = f.rest * 0.22; });`,
  agent: `// Sức xử lý của bộ chạy agent. GIẢ ĐỊNH: mỗi bản chạy phục vụ 14 lượt agent mỗi giây.
Object.assign(P, { pods: 6, perPod: 14, auto: false, toolsPerTurn: 2.1 });
STAGES.push((f) => {
  f.pods = P.auto ? Math.max(P.pods, Math.ceil(f.rest / P.perPod)) : P.pods;
  f.cap = f.pods * P.perPod;
  f.agentTurns = Math.min(f.rest, f.cap);
  f.util = f.cap > 0 ? f.rest / f.cap : 0;
  const overflow = Math.max(0, f.rest - f.cap);
  f.failed += overflow;
  f.rest = f.agentTurns;
  f.toolCalls = f.agentTurns * P.toolsPerTurn;
  f.wait += f.util > 1 ? Math.min(30, (f.util - 1) * 2.5) : f.util * 0.08;
  for (let i = 0; i < MAX_LANES; i++) S.laneQ[i] = Math.min(1.4, f.util * (i === 0 ? 1 + f.hotShare * 2 : 1));
});`,
  knowledge: `// Lượt tra tri thức sinh ra từ lượt agent. GIẢ ĐỊNH: 62% lượt có tra, mỗi lượt 2,4 truy vấn.
Object.assign(P, { kbShare: 62 });
STAGES.push((f) => { f.kbQ = f.agentTurns * (P.kbShare / 100) * 2.4; });`,
  genai: `// Lượt gọi mô hình. GIẢ ĐỊNH: mỗi lượt agent gọi mô hình 1,6 lần.
Object.assign(P, { litellmUp: true, llmPerTurn: 1.6 });
STAGES.push((f) => {
  f.llm = f.agentTurns * P.llmPerTurn;
  if (!P.litellmUp) { f.llmFail = f.llm; f.llm = 0; f.failed += f.agentTurns; f.rest = 0; }
});`,
  automation: `// Bước tự động chạy nền, phần lớn không do người dùng gõ. GIẢ ĐỊNH toàn bộ.
Object.assign(P, { autoSteps: 40 });
STAGES.push((f) => { f.auto = P.autoSteps + f.agentTurns * 0.05; });`,
  integrations: `// Lời gọi ra hệ thống bên ngoài, sinh ra từ công cụ mà agent dùng. GIẢ ĐỊNH: 18% lượt gọi công cụ đi ra ngoài.
STAGES.push((f) => { f.conn = f.toolCalls * 0.18 + f.auto * 0.3; });`,
  data: `// Tải lên database và xe buýt sự kiện. GIẢ ĐỊNH: kích thước pool và hệ số truy vấn.
Object.assign(P, { dbPool: 90 });
STAGES.push((f) => {
  f.dbQ = (f.rest - f.cached) * 2.2 + f.kbQ * 1.8 + f.auto * 1.2;
  f.dbCap = P.dbPool * 12;                       // GIẢ ĐỊNH: mỗi kết nối phục vụ 12 truy vấn mỗi giây
  f.dbOver = Math.max(0, f.dbQ - f.dbCap);
  if (f.dbOver > 0) { f.wait += Math.min(20, f.dbOver / Math.max(1, f.dbCap) * 3); f.failed += f.dbOver * 0.04; }
  f.evts = f.agentTurns * 1.4 + f.auto * 2 + f.conn * 0.5;
});`,
  governance: `// Sổ kiểm toán ghi lại sự kiện. Không chặn đường đi của request.
STAGES.push((f) => { f.audited = f.evts * 0.85; });`,
  v1: `// Phiên bản 1 vẫn phục vụ phần lưu lượng của nó, và vẫn bị phiên bản 2 tra cứu.
STAGES.push((f) => { f.v1Lookups = f.agentTurns * 3; });   // GIẢ ĐỊNH: khoảng 3 điểm gọi sang blocky mỗi lượt agent`,
  obs: `// Dòng log sinh ra. GIẢ ĐỊNH: mỗi request khoảng 6 dòng.
STAGES.push((f) => { f.logLines = (f.inn + f.auto) * 6; });`,
};

export const UIS = {
  edge: `HUDS.push((r) => { $('mEdge').textContent = fmt(r.blocked); cls($('mEdge'), r.blocked > 1 ? 'warn' : ''); });
STORIES.push((r) => r.blocked > r.inn * 0.1 ? [{ level: 'main', html: \`<p><b class="warn">Biên đang cắt bớt lưu lượng.</b> \${fmt(r.blocked)}/giây bị chặn vì vượt giới hạn tốc độ hoặc quota tenant. Giảm tải vào, nâng ngưỡng ở biên, hoặc tắt quota để xem phần nào do tenant ồn ào gây ra.</p>\` }] : []);`,
  identity: `HUDS.push((r) => { $('mAuth').textContent = fmt(r.unauth + r.denied); });`,
  authz: `HUDS.push((r) => { $('mFga').textContent = P.fgaUp ? 'bình thường' : 'không với tới được'; cls($('mFga'), P.fgaUp ? '' : 'bad'); });
STORIES.push((r) => !P.fgaUp ? [{ level: 'main', html: '<p><b class="bad">Không với tới OpenFGA.</b> Dưới chính sách mạng chặn mặc định, gói tin bị thả chứ không bị từ chối, nên mọi lượt kiểm quyền treo tới hết hạn 10 giây rồi hỏng. Triệu chứng là timeout, không phải lỗi 401, nên dễ bị đọc nhầm thành sự cố của OpenFGA. Kiểm tra namespace của service có trong danh sách cho phép ở mọi môi trường không.</p>' }] : []);`,
  agent: `HUDS.push((r) => {
  $('mPods').textContent = nf.format(r.pods); $('mUtil').textContent = Math.round(r.util * 100) + '%';
  cls($('mUtil'), r.util > 1 ? 'bad' : r.util > 0.8 ? 'warn' : '');
  setBar('bAgent', r.util);
  $('mTurns').textContent = fmt(r.agentTurns);
  m_agent.material.color.copy(cGreen).lerp(cRed, Math.min(1, Math.max(0, r.util - 0.5) / 0.6));
});
STORIES.push((r) => r.util > 1 ? [{ level: 'main', html: \`<p><b class="bad">Bộ chạy agent quá tải.</b> \${fmt(r.inn)} request/giây vào, nhưng \${nf.format(r.pods)} bản chạy chỉ kham được \${fmt(r.cap)} lượt/giây, nên \${fmt(r.failed)}/giây hỏng và độ trễ xếp hàng lên \${fmtWait(r.wait)}. Bật tự co giãn, hoặc tăng số bản chạy.</p>\` }] : []);`,
  genai: `HUDS.push((r) => { $('mLlm').textContent = fmt(r.llm); $('mLlmState').textContent = P.litellmUp ? 'bình thường' : 'sự cố'; cls($('mLlmState'), P.litellmUp ? '' : 'bad'); });
STORIES.push((r) => !P.litellmUp ? [{ level: 'main', html: '<p><b class="bad">LiteLLM đang có sự cố.</b> Mọi lời gọi mô hình đi qua đúng một cửa, nên mọi tính năng AI dừng cùng lúc: trả lời của agent, tóm tắt, xếp hạng lại kết quả tìm. Phần không cần mô hình vẫn chạy. Cách giảm đau là cấu hình mô hình dự phòng trong genai-hub và đặt hạn thời gian rõ ràng để báo lỗi thay vì treo.</p>' }] : []);`,
  data: `HUDS.push((r) => {
  $('mDb').textContent = fmt(r.dbQ); $('mEvt').textContent = fmt(r.evts);
  setBar('bDb', r.dbCap > 0 ? r.dbQ / r.dbCap : 0);
  cls($('mDb'), r.dbOver > 0 ? 'bad' : '');
});
STORIES.push((r) => r.dbOver > 0 ? [{ level: 'main', html: \`<p><b class="bad">Pool kết nối database đã cạn.</b> Cần \${fmt(r.dbQ)} truy vấn/giây nhưng pool chỉ kham \${fmt(r.dbCap)}, nên \${fmt(r.dbOver)}/giây phải xếp hàng và độ trễ cộng thêm. Nâng kích thước pool, hoặc giảm số truy vấn mỗi lượt, hoặc tăng tỉ lệ trả từ bộ nhớ tạm.</p>\` }] : []);`,
  v1: `HUDS.push((r) => { $('mV1').textContent = fmt(r.v1); $('mV1Look').textContent = fmt(r.v1Lookups); });
STORIES.push((r) => r.v1Lookups > 0 ? [{ level: 'note', html: \`<p class="muted">Phiên bản 2 vẫn tra sang blocky khoảng \${fmt(r.v1Lookups)} lần mỗi giây (giả định khoảng ba điểm gọi mỗi lượt agent). Chừng nào những đường này còn, blocky chưa tắt được.</p>\` }] : []);`,
  obs: `HUDS.push((r) => { $('mLog').textContent = fmt(r.logLines); });`,
};

export const STATS = {
  edge: `  <h2>Biên và danh tính</h2>
  <div class="row"><span>Bị chặn ở biên</span><b id="mEdge"></b></div>`,
  identity: `  <div class="row"><span>Token hỏng hoặc bị từ chối quyền</span><b id="mAuth"></b></div>`,
  authz: `  <div class="row"><span>OpenFGA</span><b id="mFga"></b></div>`,
  agent: `  <h2>Bộ chạy agent</h2>
  <div class="row"><span>Bản chạy</span><b id="mPods"></b></div>
  <div class="row"><span>Lượt agent mỗi giây</span><b id="mTurns"></b></div>
  <div class="row"><span>Mức dùng</span><b id="mUtil"></b></div>
  <div class="bar"><i id="bAgent"></i></div>`,
  genai: `  <h2>Mô hình</h2>
  <div class="row"><span>Lượt gọi mô hình</span><b id="mLlm"></b></div>
  <div class="row"><span>LiteLLM</span><b id="mLlmState"></b></div>`,
  data: `  <h2>Nền móng dữ liệu</h2>
  <div class="row"><span>Truy vấn mỗi giây</span><b id="mDb"></b></div>
  <div class="bar"><i id="bDb"></i></div>
  <div class="row"><span>Sự kiện mỗi giây</span><b id="mEvt"></b></div>`,
  v1: `  <h2>Phiên bản 1</h2>
  <div class="row"><span>Request phiên bản 1 phục vụ</span><b id="mV1"></b></div>
  <div class="row"><span>Lượt phiên bản 2 tra sang blocky</span><b id="mV1Look"></b></div>`,
  obs: `  <div class="row"><span>Dòng log mỗi giây</span><b id="mLog"></b></div>`,
};

export const CONTROLS = {
  client: `  <label>Phần lưu lượng vẫn do phiên bản 1 phục vụ <b data-val="v1Share" data-unit="%"></b></label>
  <input type="range" data-param="v1Share" min="0" max="90" step="1" aria-label="Phần lưu lượng vẫn do phiên bản 1 phục vụ">`,
  edge: `  <label>Ngưỡng giới hạn ở biên <b data-val="edgeLimit"></b></label>
  <input type="range" data-param="edgeLimit" min="200" max="12000" step="100" aria-label="Ngưỡng giới hạn ở biên">
  <label class="check"><input type="checkbox" data-param="quotaOn"> Bật quota theo tenant</label>`,
  agent: `  <label>Số bản chạy mastra-operators <b data-val="pods"></b></label>
  <input type="range" data-param="pods" min="1" max="40" step="1" aria-label="Số bản chạy mastra-operators">
  <label class="check"><input type="checkbox" data-param="auto"> Tự co giãn theo tải</label>`,
  authz: `  <label class="check"><input type="checkbox" data-param="fgaUp"> OpenFGA với tới được</label>`,
  genai: `  <label class="check"><input type="checkbox" data-param="litellmUp"> LiteLLM hoạt động</label>`,
  data: `  <label>Kích thước pool kết nối database <b data-val="dbPool"></b></label>
  <input type="range" data-param="dbPool" min="5" max="400" step="5" aria-label="Kích thước pool kết nối database">`,
};
