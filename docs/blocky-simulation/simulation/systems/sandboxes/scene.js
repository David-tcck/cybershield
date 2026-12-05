/* ---------- Một lời gọi đi từ trái sang phải qua các tầng của service ---------- */
function spawnRequest() {
  const s = S.r;
  const z = (Math.random() - .5) * 9;
  const from = v(X.caller, (Math.random() - .5) * 4, z);
  const http = v(X.http, 0, z);
  if (Math.random() < share(s.badReq, s.inn)) return spawn([from, http, v(X.http + 3, -10 - Math.random() * 4, z)], 'rej', 0);
  const auth = v(X.auth, 0, z);
  if (Math.random() < share(s.unauth, s.inn)) return spawn([from, http, auth, v(X.auth + 3, -10 - Math.random() * 4, z)], 'rej', 0);
  const az = v(X.authz, 0, z);
  if (Math.random() < share(s.denied, s.inn)) return spawn([from, http, auth, az, v(X.authz + 3, -10 - Math.random() * 4, z)], 'rej', 0);
  const app = v(X.app, 0, z);
  if (Math.random() < share(s.failed, s.inn)) return spawn([from, http, auth, az, app, v(X.app + 4, -11 - Math.random() * 4, z)], 'rej', 0, [3]);
  const path = [from, http, auth, az, app];
  if (Math.random() < 0.72) path.push(v(X.store, 0, z));
  const callsOut = Math.random() < share(s.calls, Math.max(1, s.work));
  if (callsOut) path.push(v(X.out, 0, z));
  spawn(path, callsOut ? 'llm' : 'ok', 0, [3]);
  if (Math.random() < 0.35) setTimeout(() => spawn([v(X.app, 1, z), v(X.bus - 8, 0, 26), v(X.bus, 0, 26)], 'write', 0), 500);
  if (Math.random() < 0.22) setTimeout(() => spawn([v(X.app, -1, z), v(X.obs - 12, -4, -26), v(X.obs, -4, -26)], 'write', 0), 800);
}
