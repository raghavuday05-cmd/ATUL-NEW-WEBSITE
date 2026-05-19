/* ============== CASE STUDY PAGE — SHARED POLISH ============== */
(function () {
  /* scroll progress bar */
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

  /* back to top */
  const btn = document.createElement('button');
  btn.id = 'back-to-top';
  btn.innerHTML = '↑';
  btn.setAttribute('aria-label', 'Back to top');
  document.body.appendChild(btn);
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 600);
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* button ripple */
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

  /* reveal on scroll */
  const upReveals = document.querySelectorAll(
    '.cs-content h2, .cs-content > p, .cs-content > ul, .cs-quote, .cs-metrics, .cs-nav, .cs-final-cta, .cs-hero-grid'
  );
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

  /* animate metric numbers when they come into view */
  const numObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const text = el.textContent.trim();
      const match = text.match(/^([\d,.]+)(.*)$/);
      if (match) {
        const target = parseFloat(match[1].replace(/,/g, ''));
        const suffix = match[2];
        if (!isNaN(target) && target > 0) {
          let cur = 0;
          const step = Math.max(1, target / 40);
          const isInt = Number.isInteger(target);
          const tick = () => {
            cur = Math.min(target, cur + step);
            const display = isInt ? Math.floor(cur).toLocaleString() : cur.toFixed(2);
            el.textContent = display + suffix;
            if (cur < target) requestAnimationFrame(tick);
          };
          tick();
        }
      }
      numObs.unobserve(el);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.cs-metric strong').forEach(el => numObs.observe(el));
})();
