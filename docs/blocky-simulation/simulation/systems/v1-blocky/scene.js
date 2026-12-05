/* ---------- Cách sinh hạt của hệ thống này: một request đi từ client sang phải ---------- */
function spawnRequest() {
  const s = S.r;
  const lane = pickLane(), z = laneZ[lane] ?? 0;
  const from = v(X.client, (Math.random() - .5) * 4, z + (Math.random() - .5) * 3);
  const ing = v(X.ingress, 0, z);
  // Bị chặn ngay ở ingress vì vượt giới hạn tốc độ
  if (Math.random() < share(s.blocked, s.inn)) return spawn([from, ing, v(X.ingress + 3, -10 - Math.random() * 4, z)], 'rej', lane);
  const tyk = v(X.tyk, 0, z), auth = v(X.auth, 0, z);
  // Token hỏng, auth loại
  if (Math.random() < share(s.unauth, s.inn)) return spawn([from, ing, tyk, auth, v(X.auth + 3, -10 - Math.random() * 4, z)], 'rej', lane);
  const ten = v(X.tenant, 0, z), blk = v(X.blocky, 0, z);
  // Trả từ cache trong pod, không xuống database
  if (Math.random() < share(s.cached, s.inn)) return spawn([from, ing, tyk, auth, ten, blk, v(X.blocky, 14, z)], 'cache', lane);
  // Hỏng vì pool cạn hoặc pod quá tải
  if (Math.random() < share(s.failed, s.inn)) return spawn([from, ing, tyk, auth, ten, blk, v(X.blocky + 4, -11 - Math.random() * 4, z)], 'rej', lane, [5]);
  const path = [from, ing, tyk, auth, ten, blk, v(X.mongo, 0, z), v(X.pg, 0, z)];
  const usesLlm = Math.random() < share(s.llm, s.inn - s.cached);
  if (usesLlm) path.push(v(X.llm, 0, z));
  spawn(path, usesLlm ? 'llm' : 'ok', lane, [5]);
  // Nhánh phụ: dòng log sinh ra đi xuống Alloy và Loki
  if (Math.random() < 0.22) setTimeout(() => spawn([v(X.blocky, -1, z), v(X.tel, -18, -30), v(X.tel + 26, -18, -30), v(X.tel + 50, -18, -30)], 'write', lane), 700);
}
