/* ---------- Cách sinh hạt: một request đi từ mặt tiền sang phải qua cả nền tảng ---------- */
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
}
