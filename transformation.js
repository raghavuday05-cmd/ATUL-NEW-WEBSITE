/* ============== SHARED PAGE POLISH ============== */
(function () {
  const bar = document.createElement('div');
  bar.id = 'scroll-progress';
  document.body.appendChild(bar);
  const update = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  };
  update();
  window.addEventListener('scroll', update, { passive: true });

  const btn = document.createElement('button');
  btn.id = 'back-to-top';
  btn.innerHTML = '↑';
  btn.setAttribute('aria-label', 'Back to top');
  document.body.appendChild(btn);
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 600);
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  document.addEventListener('click', (e) => {
    const target = e.target.closest('.btn, .card-cta');
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    target.appendChild(ripple);
    setTimeout(() => ripple.remove(), 700);
  });

  const upReveals = document.querySelectorAll('.tx-card, .cr-cta-block');
  upReveals.forEach(el => el.classList.add('reveal-up'));
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  upReveals.forEach(el => io.observe(el));
})();

/* ============== TRANSFORMATION PAGE LIGHTBOX ============== */
(function () {
  const sides = document.querySelectorAll('.tx-side');
  const lb = document.getElementById('lightbox');
  if (!sides.length || !lb) return;

  const lbImg = document.getElementById('lb-img');
  const lbWrap = document.querySelector('.lb-imgwrap');
  const lbCounter = document.getElementById('lb-counter');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');

  /* skip slots that failed to load */
  const valid = Array.from(sides).filter(el => !el.classList.contains('missing'));
  const total = valid.length;
  let index = 0;

  function show() {
    const item = valid[index];
    if (!item) return;
    const img = item.querySelector('img');
    lbWrap.classList.add('swapping');
    setTimeout(() => {
      lbImg.src = img.getAttribute('src') || '';
      lbImg.alt = img.alt || '';
      if (lbCounter) lbCounter.textContent = `${index + 1} / ${total}`;
      lbWrap.classList.remove('swapping');
    }, 180);
  }

  function open(i) {
    index = i;
    show();
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-open');
  }

  function close() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lb-open');
  }

  function step(delta) {
    index = (index + delta + total) % total;
    show();
  }

  valid.forEach((item, i) => {
    item.addEventListener('click', () => open(i));
  });

  lbClose && lbClose.addEventListener('click', close);
  lbPrev && lbPrev.addEventListener('click', () => step(-1));
  lbNext && lbNext.addEventListener('click', () => step(1));
  lb.querySelector('[data-lb-close]').addEventListener('click', close);

  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });

  /* swipe */
  let touchStartX = 0;
  lb.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  });
})();
