// Khối 3D của module: nhãn topic và các làn partition.
// Module nào có một consumer trên mỗi làn (processor, detector) thì tự đăng ký vào LANE_NODES trong scene.js của nó.
THEME.dark.lane = 0x1e293b; THEME.light.lane = 0xc3cedb;
const LANE_GAP = 3.2, MAX_LANES = 12;
const topicRaw = pick(label('Kafka', 'topic raw · partition theo tenant'), 'bus'); topicRaw.position.set((X.rawA + X.rawB) / 2, 9, -24); scene.add(topicRaw);
const topicNorm = pick(label('topic normalized', ''), 'bus'); topicNorm.position.set((X.normA + X.normB) / 2, 9, -24); scene.add(topicNorm);

// Các làn partition (vẽ tối đa 12 làn; nhiều hơn thì mỗi làn đại diện cho một nhóm partition)
const lanes = new THREE.Group(); scene.add(lanes);
let V = 6, laneZ = [], fillRaw = [], fillNorm = [];
const laneMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
let laneClickable = [];
function buildLanes() {
  lanes.clear(); laneZ = []; fillRaw = []; fillNorm = []; laneClickable = [];
  const lpick = (o, key) => { o.userData.key = key; laneClickable.push(o); return o; };
  V = Math.min(P.parts, MAX_LANES);
  for (let i = 0; i < V; i++) {
    const z = (i - (V - 1) / 2) * LANE_GAP; laneZ.push(z);
    for (const [a, b, arr] of [[X.rawA, X.rawB, fillRaw], [X.normA, X.normB, fillNorm]]) {
      const rail = lpick(new THREE.Mesh(new THREE.BoxGeometry(b - a, 0.15, 2.6), laneMat), 'bus'); rail.position.set((a + b) / 2, -0.6, z); lanes.add(rail);
      const fill = new THREE.Mesh(new THREE.BoxGeometry(1, 0.9, 1.5), new THREE.MeshStandardMaterial({ color: 0x22c55e, transparent: true, opacity: 0.55 }));
      fill.userData = { a, b }; lanes.add(fill); arr.push(fill);
    }
    const mk = (x, c, key) => { const m = lpick(new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 2.4), new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 })), key); m.position.set(x, 0, z); lanes.add(m); };
    for (const n of LANE_NODES) mk(n.x(), n.color, n.key);
  }
  for (const n of LANE_NODES) { const l = lpick(label(n.title, n.sub), n.key); l.position.set(n.x() - (n.dx || 0), 6, laneZ[V - 1] + 5); lanes.add(l); }
}
function paintLanes() {
  const full = Math.max(1, S.r.pc * 30);       // 30 giây tồn đọng = làn đầy màu đỏ
  for (let i = 0; i < V; i++) for (const [arr, q] of [[fillRaw, S.rawQ], [fillNorm, S.normQ]]) {
    const f = Math.min(1, q[i] / full), m = arr[i], { a, b } = m.userData, len = Math.max(0.001, (b - a) * f);
    m.scale.x = len; m.position.set(b - len / 2, 0, laneZ[i]);      // hàng đợi dồn về phía consumer
    m.visible = f > 0.002; m.material.color.copy(cGreen).lerp(cRed, f);
  }
}

THEME_HOOKS.push((t) => laneMat.color.setHex(t.lane));
