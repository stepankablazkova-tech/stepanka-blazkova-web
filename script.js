// ---- Animace při scrollování (objevení prvků) ----
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal, .reveal-img').forEach(el => io.observe(el));

// ---- Lightbox pro fotky a plakáty ----
const lb = document.getElementById('lightbox');
const lbImg = lb.querySelector('img');

document.querySelectorAll('[data-zoom]').forEach(fig => {
  fig.addEventListener('click', () => {
    const img = fig.querySelector('img');
    if (!img) return;               // obrázek ještě není nahraný
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
  });
});

function closeLb() {
  lb.classList.remove('open');
  lb.setAttribute('aria-hidden', 'true');
}
lb.addEventListener('click', closeLb);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });

// ---- Videa: v daném čase hraje jen jedno ----
// ---- Videa: spustit při zobrazení, zastavit při odscrollování ----
const autoVideos = document.querySelectorAll('video[data-autoplay]');
const videoObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) {
      v.play().catch(() => {});   // prohlížeč může přehrání odmítnout, není to chyba
    } else {
      v.pause();
    }
  });
}, { threshold: 0.4 });            // video se spustí, když je vidět z 40 %

autoVideos.forEach(v => videoObserver.observe(v));

// ---- Rok v patičce ----
document.getElementById('year').textContent = new Date().getFullYear();
// ---- Slidery (screeny e-shopů) ----
document.querySelectorAll('.slider').forEach(sl => {
  const track = sl.querySelector('.slides');
  const count = sl.querySelector('.sl-count');
  const prev  = sl.querySelector('.prev');
  const next  = sl.querySelector('.next');
  const imgs  = () => track.querySelectorAll('img');   // aktuální seznam (po odstranění chybějících)
  let i = 0;

  function update() {
    const n = imgs().length;
    if (i >= n) i = 0;
    track.style.transform = `translateX(-${i * 100}%)`;
    count.textContent = n ? `${i + 1} / ${n}` : '';
    const many = n > 1;
    prev.style.display = next.style.display = many ? '' : 'none';
  }
  function go(step) {
    const n = imgs().length;
    if (!n) return;
    i = (i + step + n) % n;
    update();
  }

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));

  // klávesnice
  sl.tabIndex = 0;
  sl.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  go(-1);
    if (e.key === 'ArrowRight') go(1);
  });

  // přejetí prstem
  let x0 = null;
  sl.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  sl.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    x0 = null;
  });

  // klik na obrázek = velký náhled
  track.addEventListener('click', e => {
    if (e.target.tagName !== 'IMG') return;
    lbImg.src = e.target.src;
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
  });

  window.addEventListener('load', update);
  update();
});