/* ======================================================================
   3d. GIỚI THIỆU DỰ ÁN — mở bằng nút trên thanh công cụ hoặc phím I
   ====================================================================== */
const intro = $('intro'), introText = $('introText');
// Các mục được ghép từ modules/*/intro/*.html theo thứ tự tên file; số thứ tự được đánh tự động ở đây.
introText.querySelectorAll('section:not(.review)').forEach((sec, n) => {
  const h = sec.querySelector('h2'); h.textContent = `${n + 1}. ${h.textContent}`;
  const a = document.createElement('a'); a.href = '#' + sec.id; a.textContent = sec.querySelector('h2').textContent;
  a.addEventListener('click', (e) => { e.preventDefault(); sec.scrollIntoView({ block: 'start' }); });
  $('introToc').append(a);
});
introText.addEventListener('scroll', () => {
  let cur = null;
  introText.querySelectorAll('section:not(.review)').forEach((sec) => { if (sec.offsetTop - introText.scrollTop < 140) cur = sec.id; });
  $('introToc').querySelectorAll('a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + cur));
});
function openIntro() { intro.classList.add('open'); intro.focus(); introText.dispatchEvent(new Event('scroll')); }
function closeIntro() { intro.classList.remove('open'); }
$('openIntro').addEventListener('click', openIntro);
$('closeIntro').addEventListener('click', closeIntro);
intro.addEventListener('mousedown', (e) => { if (e.target === intro) closeIntro(); });
introText.querySelectorAll('[data-goto]').forEach((b) => b.addEventListener('click', () => { closeIntro(); if (!VIEW.labels) toggleView('labels'); showInfo(b.dataset.goto); }));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeIntro();
  else if ((e.key === 'i' || e.key === 'I') && !e.target.matches('input, textarea, select') && !e.ctrlKey && !e.metaKey) (intro.classList.contains('open') ? closeIntro : openIntro)();
});

