/* ======================================================================
   CẢNH 3D — KIT: renderer, camera, nhãn, box(), làn, động cơ hạt.
   Không chứa gì riêng của một hệ thống: tọa độ lấy từ SYS.x, cách sinh hạt do
   systems/<khóa>/scene.js định nghĩa bằng hàm spawnRequest().
   ====================================================================== */
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true }); }
catch (e) { document.getElementById('err').style.display = 'flex'; document.querySelector('#err h1').textContent = 'Trình duyệt không hỗ trợ WebGL'; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0f14);
scene.fog = new THREE.Fog(0x0b0f14, 220, 460);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 600);
const CAM = SYS.camera || { pos: [-6, 96, 172], target: [-6, 2, 0] };
camera.position.set(...CAM.pos);
const orbit = new OrbitControls(camera, renderer.domElement);
orbit.target.set(...CAM.target); orbit.enableDamping = true; orbit.maxDistance = 420; orbit.minDistance = 20;
scene.add(new THREE.AmbientLight(0xffffff, 0.75));
const sun = new THREE.DirectionalLight(0xffffff, 1.1); sun.position.set(20, 60, 40); scene.add(sun);
let grid = new THREE.GridHelper(240, 48, 0x1c2633, 0x141b24); grid.position.y = -6; scene.add(grid);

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
let labelTier = 0;      // nhãn so le hai tầng, vì các khối đứng gần nhau
const cGreen = new THREE.Color(0x22c55e), cRed = new THREE.Color(0xef4444);
const pick = (obj, key) => { obj.userData.key = key; clickable.push(obj); return obj; };
function box(key, name, sub, x, y, z, w, h, d, color) {
  const m = pick(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.55, roughness: 0.5 })), key);
  m.position.set(x, y, z); scene.add(m);
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color })));
  const lift = (labelTier++ % 2) * 7;      // so le để nhãn của hai khối cạnh nhau không chồng
  const l = pick(label(name, sub), key); l.position.set(x, y + h / 2 + 4 + lift, z); scene.add(l);
  return m;
}
// Vị trí các thành phần theo trục X (trái → phải là chiều một đơn vị tải đi). Do hệ thống khai báo.
const X = SYS.x;
const link = (a, b) => { const g = new THREE.BufferGeometry().setFromPoints([a, b]); scene.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x334155 }))); };
const v = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- Làn song song. Hệ thống nào không cần thì đặt SYS.lanes = null. ---------- */
const LANES = SYS.lanes || null;                      // { max, countOf: () => số, barX: () => số, hot?: bool }
const MAX_LANES = LANES ? LANES.max : 1;
let V = MAX_LANES, laneZ = [0], laneGroup = new THREE.Group(); scene.add(laneGroup);
let laneBars = [], laneClickable = [];
const laneMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.95 });
S.laneQ = new Array(MAX_LANES).fill(0);
function buildLanes() {
  laneGroup.clear(); laneBars = []; laneClickable = [];
  if (!LANES) { V = 1; laneZ = [0]; S.laneQ = [0]; return; }
  V = Math.max(1, Math.min(MAX_LANES, LANES.countOf()));
  laneZ = Array.from({ length: V }, (_, i) => (i - (V - 1) / 2) * 5.2);
  for (let i = 0; i < V; i++) {
    const z = laneZ[i];
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1, 0.9, 3.6), new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.95 }));
    bar.position.set(LANES.barX(), -9.5, z); laneGroup.add(bar); laneBars.push(bar);
    for (const n of LANE_NODES) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(n.w || 3.4, n.h || 3.4, 5.2), new THREE.MeshStandardMaterial({ color: n.color, transparent: true, opacity: 0.5 }));
      m.userData.key = n.key; laneClickable.push(m);
      m.position.set(n.x() + (n.dx || 0), 0, z); laneGroup.add(m);
    }
  }
  S.laneQ = new Array(MAX_LANES).fill(0);
}
function paintLanes() {
  if (!LANES) return;
  for (let i = 0; i < laneBars.length; i++) {
    const fill = Math.min(1, S.laneQ[i] || 0);
    const b = laneBars[i];
    b.scale.x = Math.max(0.04, fill) * 16;
    b.position.x = LANES.barX() - 8 + b.scale.x / 2;
    b.material.color.set(fill > 0.8 ? 0xef4444 : fill > 0.35 ? 0xf59e0b : 0x22c55e);
  }
}
// Làn nào cho một đơn vị tải: làn 0 là làn "ồn ào" nếu hệ thống có khái niệm đó.
function pickLane() {
  if (!LANES) return 0;
  const hot = LANES.hot && Math.random() < (P.hot || 0) / 100;
  return hot ? 0 : (V > 1 ? 1 + Math.floor(Math.random() * (V - 1)) : 0);
}

/* ---------- Hạt = một nhóm đơn vị tải đi qua hệ thống ---------- */
const MAXP = 3500, COLORS = { ok: 0x38bdf8, llm: 0xf97316, rej: 0xef4444, cache: 0xa78bfa, write: 0x22c55e };
const pMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 8, 6), new THREE.MeshBasicMaterial(), MAXP);
pMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); pMesh.frustumCulled = false; scene.add(pMesh);
const parts = Array.from({ length: MAXP }, () => ({ alive: false, pts: null, seg: 0, pos: new THREE.Vector3(), lane: 0, queued: [] }));
const dummy = new THREE.Object3D(), col = new THREE.Color();
let cursor = 0;
function spawn(pts, kind, lane, queued) {
  for (let n = 0; n < MAXP; n++) {
    const p = parts[cursor = (cursor + 1) % MAXP];
    if (p.alive) continue;
    p.alive = true; p.pts = pts; p.seg = 0; p.pos.copy(pts[0]); p.lane = lane || 0; p.queued = queued || [];
    pMesh.setColorAt(cursor, col.set(COLORS[kind])); pMesh.instanceColor.needsUpdate = true;
    return;
  }
}
// Tỉ lệ một nhánh trong dòng chảy, dùng để quyết định số phận của một hạt.
const share = (part, whole) => part / Math.max(1, whole);
function moveParticles(dt) {
  const base = 28;
  for (let i = 0; i < MAXP; i++) {
    const p = parts[i];
    if (!p.alive) { dummy.position.set(0, -999, 0); dummy.updateMatrix(); pMesh.setMatrixAt(i, dummy.matrix); continue; }
    let speed = base;
    if (p.queued.includes(p.seg)) {          // đang trong tầng có hàng đợi: càng đầy càng chậm
      const q = Math.min(1, S.laneQ[p.lane] || 0);
      speed = base * Math.max(0.07, 1 - q * 0.95);
    }
    const target = p.pts[p.seg + 1], d = p.pos.distanceTo(target), stepLen = speed * dt;
    if (stepLen >= d) { p.pos.copy(target); if (++p.seg >= p.pts.length - 1) p.alive = false; }
    else p.pos.lerp(target, stepLen / d);
    dummy.position.copy(p.pos); dummy.updateMatrix(); pMesh.setMatrixAt(i, dummy.matrix);
  }
  pMesh.instanceMatrix.needsUpdate = true;
}
