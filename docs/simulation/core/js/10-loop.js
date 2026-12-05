/* ======================================================================
   4. VÒNG LẶP
   ====================================================================== */
let last = performance.now(), carry = 0, uiTimer = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (VIEW.running) {
    step(dt);
    carry += spawnRate() * dt;
    while (carry >= 1) { spawnRequest(); carry -= 1; }
    moveParticles(dt); paintLanes();
  }
  if ((uiTimer += dt) > 0.25) { hud(); story(); if (openKey && $('dLive')) $('dLive').textContent = INFO[openKey].live(S.r); uiTimer = 0; }
  orbit.update(); renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
apply('normal'); step(0.016); hud(); story(); viewReady = true; if (openKey) { detailSections(); foldLabel(); } applyView(); applyTheme(VIEW.theme || 'dark');
try { if (!localStorage.getItem('cybershield-sim-intro')) { openIntro(); localStorage.setItem('cybershield-sim-intro', '1'); } } catch { /* bỏ qua */ }
window.__sim = { P, S, apply, showInfo, INFO, VIEW };          // tiện kiểm tra trong console
requestAnimationFrame(frame);
