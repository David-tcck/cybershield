/* ======================================================================
   CẢNH 3D — LÕI: renderer, camera, nhãn, box(), vị trí X, hạt request
   ====================================================================== */
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true }); }
catch (e) { document.getElementById('err').style.display = 'flex'; document.querySelector('#err h1').textContent = 'Trình duyệt không hỗ trợ WebGL'; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0f14);
scene.fog = new THREE.Fog(0x0b0f14, 200, 420);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 500);
camera.position.set(-8, 92, 166);
const orbit = new OrbitControls(camera, renderer.domElement);
orbit.target.set(-8, 2, 0); orbit.enableDamping = true; orbit.maxDistance = 320; orbit.minDistance = 25;
scene.add(new THREE.AmbientLight(0xffffff, 0.75));
const sun = new THREE.DirectionalLight(0xffffff, 1.1); sun.position.set(20, 60, 40); scene.add(sun);
let grid = new THREE.GridHelper(220, 44, 0x1c2633, 0x141b24); grid.position.y = -6; scene.add(grid);

// Màu của cảnh 3D theo giao diện. Khối nào cần màu riêng thì thêm trường vào đây qua THEME.dark.x / THEME.light.x trong scene.js của mình.
const THEME = { dark: { bg: 0x0b0f14, grid1: 0x1c2633, grid2: 0x141b24, text: '#e6edf3', sub: '#8b98a8' },
                light: { bg: 0xeef2f6, grid1: 0xb6c2d0, grid2: 0xd5dde6, text: '#0f1720', sub: '#3d4856' } };
let theme = 'dark';
function drawLabel(sp) {
  const { text, sub } = sp.userData, c = sp.material.map.image, g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  const fit = (t, size, weight) => { do { g.font = `${weight} ${size}px system-ui,sans-serif`; size -= 2; } while (g.measureText(t).width > 496 && size > 14); };
  g.textAlign = 'center';
  fit(text, 40, 600); g.fillStyle = THEME[theme].text; g.fillText(text, 256, 50);
  if (sub) { fit(sub, 26, 400); g.fillStyle = THEME[theme].sub; g.fillText(sub, 256, 92); }
  sp.material.map.needsUpdate = true;
}
function label(text, sub) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false }));
  sp.userData.text = text; sp.userData.sub = sub; drawLabel(sp);
  sp.scale.set(26, 6.5, 1); return sp;
}
const clickable = [];
const cGreen = new THREE.Color(0x22c55e), cRed = new THREE.Color(0xef4444);
const pick = (obj, key) => { obj.userData.key = key; clickable.push(obj); return obj; };
function box(key, name, sub, x, y, z, w, h, d, color) {
  const m = pick(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.55, roughness: 0.5 })), key);
  m.position.set(x, y, z); scene.add(m);
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color })));
  const l = pick(label(name, sub), key); l.position.set(x, y + h / 2 + 4, z); scene.add(l);
  return m;
}
// Vị trí các thành phần theo trục X (trái → phải là chiều dữ liệu đi)
const X = { src: -76, edge: -58, rawA: -46, rawB: -14, proc: -10, normA: -6, normB: 16, det: 20, alerts: 40, ui: 62 };
const link = (a, b) => { const g = new THREE.BufferGeometry().setFromPoints([a, b]); scene.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x334155 }))); };

/* ---------- Hạt = một nhóm event đi qua hệ thống ---------- */
const MAXP = 3500, COLORS = { ok: 0x38bdf8, attack: 0xf97316, rej: 0xef4444, bad: 0xa78bfa, store: 0x22c55e };
const pMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 8, 6), new THREE.MeshBasicMaterial(), MAXP);
pMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); pMesh.frustumCulled = false; scene.add(pMesh);
const parts = Array.from({ length: MAXP }, () => ({ alive: false, pts: null, seg: 0, pos: new THREE.Vector3(), lane: 0 }));
const dummy = new THREE.Object3D(), col = new THREE.Color();
let cursor = 0;
function spawn(pts, kind, lane, queued) {
  for (let n = 0; n < MAXP; n++) {
    const p = parts[cursor = (cursor + 1) % MAXP];
    if (p.alive) continue;
    p.alive = true; p.pts = pts; p.seg = 0; p.pos.copy(pts[0]); p.lane = lane; p.queued = queued || [];
    pMesh.setColorAt(cursor, col.set(COLORS[kind])); pMesh.instanceColor.needsUpdate = true;
    return;
  }
}
const v = (x, y, z) => new THREE.Vector3(x, y, z);
function spawnRequest() {
  const s = S.r, hot = !P.subkey && Math.random() < P.hot / 100;
  const lane = hot ? 0 : Math.floor(Math.random() * V), z = laneZ[lane];
  const from = v(X.src + 3, (Math.random() - .5) * 4, (Math.random() - .5) * 32), al = v(X.edge, 0, z * 0.9);
  if (Math.random() >= P.keep / 100) return spawn([from, al, v(X.edge, 18, -18 + (Math.random() - .5) * 5)], 'bad', lane);            // chỉ vào Loki
  if (Math.random() < s.drop / Math.max(1, s.kept)) return spawn([from, al, v(X.edge + 5, -11 - Math.random() * 4, z)], 'rej', lane);    // Kafka nghẽn, Alloy bỏ
  const attack = Math.random() < RATE.attack * 4;      // phóng đại x4 để dễ nhìn
  const path = [from, al, v(X.rawA, 0, z), v(X.rawB, 0, z), v(X.proc, 0, z), v(X.normA, 0, z), v(X.normB, 0, z), v(X.det, 0, z)];
  if (attack) path.push(v(X.alerts - 3, 0, (Math.random() - .5) * 6));
  spawn(path, attack ? 'attack' : 'ok', lane, [2, 5]);      // đoạn 2 và 5 là nằm trên Kafka
  if (Math.random() < 0.25) setTimeout(() => spawn([v(X.proc, 1, z), v(X.proc, 18, (Math.random() - .5) * 8)], 'store', lane), 900);
  if (Math.random() < 0.006) spawn([v(X.proc, 0, z), v(X.proc - 16, -3, 30)], 'rej', lane);                                            // không xử lý được → dead-letter
}
function moveParticles(dt) {
  const base = 26;
  for (let i = 0; i < MAXP; i++) {
    const p = parts[i];
    if (!p.alive) { dummy.position.set(0, -999, 0); dummy.updateMatrix(); pMesh.setMatrixAt(i, dummy.matrix); continue; }
    let speed = base;
    if (p.queued.includes(p.seg)) {            // trong hàng đợi: càng đầy càng chậm
      const q = Math.min(1, (p.seg === 2 ? S.rawQ : S.normQ)[p.lane] / Math.max(1, S.r.pc * 30));
      speed = base * Math.max(0.07, 1 - q * 0.95);
    }
    const target = p.pts[p.seg + 1], d = p.pos.distanceTo(target), stepLen = speed * dt;
    if (stepLen >= d) { p.pos.copy(target); if (++p.seg >= p.pts.length - 1) p.alive = false; }
    else p.pos.lerp(target, stepLen / d);
    dummy.position.copy(p.pos); dummy.updateMatrix(); pMesh.setMatrixAt(i, dummy.matrix);
  }
  pMesh.instanceMatrix.needsUpdate = true;
}

