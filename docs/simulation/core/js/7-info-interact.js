let openKey = null, glow = null;
const li = (xs) => '<ul>' + xs.map((x) => `<li>${x}</li>`).join('') + '</ul>';
function showInfo(key, mesh) {
  const d = INFO[key]; if (!d) return;
  openKey = key;
  $('dTag').textContent = d.tag; $('dTitle').textContent = d.title;
  $('dBody').innerHTML = `<p>${d.role}</p><div class="live" id="dLive"></div>
    <h2 data-sec="d:in">Đầu vào</h2><dl class="io">${d.io.in.map(([n, t]) => `<dt>${n}</dt><dd>${t}</dd>`).join('')}</dl>
    <h2 data-sec="d:out">Đầu ra</h2><dl class="io">${d.io.out.map(([n, t]) => `<dt>${n}</dt><dd>${t}</dd>`).join('')}</dl>
    <h2 data-sec="d:ex">Ví dụ</h2><div>${d.io.examples.map((x) => `<div class="ex"><b>${escHtml(x.title)}</b><span class="exl">Vào</span><pre>${escHtml(x.in)}</pre><span class="exl">Ra</span><pre>${escHtml(x.out)}</pre></div>`).join('')}<p class="muted">Dữ liệu trong ví dụ là dữ liệu giả lập.</p></div>
    <h2 data-sec="d:how">Hoạt động thế nào</h2>${li(d.how)}
    <h2 data-sec="d:use">Use case hay gặp</h2>${li(d.use)}
    <h2 data-sec="d:issues">Vấn đề thường xảy ra và cách giải quyết</h2>
    <div>${d.issues.map(([name, why, fix]) => `<div class="issue"><b>${name}</b><span>${why}</span><br><em>Cách xử lý:</em> <span>${fix}</span></div>`).join('')}</div>
    <h2 data-sec="d:stack">Công nghệ và triển khai</h2><p>${d.stack}</p>`;
  $('dLive').textContent = d.live(S.r); loadReview(key); loadContext(key); if (viewReady) { detailSections(); foldLabel(); }
  $('detail').classList.add('open'); document.body.classList.add('detail-open'); $('detail').scrollTop = 0; $('detail').focus();
  if (glow) glow.material.emissive.setHex(0);
  glow = mesh && mesh.material && mesh.material.emissive ? mesh : clickable.find((o) => o.userData.key === key && o.material.emissive) || laneClickable.find((o) => o.userData.key === key && o.material.emissive && o.material !== laneMat) || null;
  if (glow) glow.material.emissive.setHex(0x335577);
  document.querySelectorAll('#chips button').forEach((b) => b.classList.toggle('active', b.dataset.key === key));
}
function hideInfo() {
  openKey = null; $('detail').classList.remove('open'); document.body.classList.remove('detail-open');
  if (glow) { glow.material.emissive.setHex(0); glow = null; }
  document.querySelectorAll('#chips button').forEach((b) => b.classList.remove('active'));
}
$('closeDetail').addEventListener('click', hideInfo);
addEventListener('keydown', (e) => { if (e.key === 'Escape') hideInfo(); });
for (const k of ORDER) { const b = document.createElement('button'); b.textContent = SHORT[k]; b.dataset.key = k; b.addEventListener('click', () => showInfo(k)); $('chips').append(b); }
markReviews();

// Bấm vào khối trong cảnh 3D (phân biệt với kéo để xoay)
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
function hit(ev) {
  const r = renderer.domElement.getBoundingClientRect();
  mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const h = ray.intersectObjects([...clickable, ...laneClickable], false)[0];
  return h ? h.object : null;
}
let downAt = null;
renderer.domElement.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
  const o = hit(e); if (o) showInfo(o.userData.key, o.isSprite ? null : o);
});
renderer.domElement.addEventListener('pointermove', (e) => { renderer.domElement.style.cursor = hit(e) ? 'pointer' : 'grab'; });


