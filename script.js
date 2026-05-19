/* ============== SCROLL REVEAL (richer, staggered) ============== */
const upReveals = document.querySelectorAll(
  '.section-head, .ba-wrap, .showcase-main, .more-card, .custom-card, .contact-info, .contact-form, ' +
  '.cta-block, .cr-cta-block, .free-review, .schedule-cta, .pricing-note'
);
upReveals.forEach(el => el.classList.add('reveal-up'));

const zoomReveals = document.querySelectorAll('.profile-card, .ba-image, .format-display');
zoomReveals.forEach(el => el.classList.add('reveal-zoom'));

/* Stagger groups */
document.querySelectorAll(
  '.services-grid, .case-grid, .pricing-grid, .testimonials-track, .about-grid, .footer-grid, .cr-collage-grid'
).forEach(el => el.classList.add('stagger'));

const allReveals = document.querySelectorAll('.reveal-up, .reveal-zoom, .stagger');
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
allReveals.forEach(el => io.observe(el));

/* ============== SCROLL PROGRESS BAR ============== */
(function initScrollProgress() {
  const bar = document.createElement('div');
  bar.id = 'scroll-progress';
  document.body.appendChild(bar);
  const update = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
    bar.style.width = pct + '%';
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
})();

/* ============== BACK TO TOP ============== */
(function initBackToTop() {
  const btn = document.createElement('button');
  btn.id = 'back-to-top';
  btn.setAttribute('aria-label', 'Back to top');
  btn.innerHTML = '↑';
  document.body.appendChild(btn);

  const onScroll = () => {
    btn.classList.toggle('show', window.scrollY > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ============== BUTTON RIPPLE EFFECT ============== */
(function initRipple() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn, .card-cta');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 700);
  });
})();

/* ============== TILT EFFECT ON KEY CARDS ============== */
(function initTilt() {
  const cards = document.querySelectorAll('.profile-card, .price-card');
  cards.forEach(card => {
    card.style.transformStyle = 'preserve-3d';
    card.style.transition = 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)';
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(1000px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ============== CONTENT SHOWCASE CAROUSEL ============== */
const thumbs = document.querySelectorAll('.thumb');
const showcaseTitle = document.getElementById('showcase-title');
const showcaseDesc = document.getElementById('showcase-desc');
const showcaseImg = document.getElementById('showcase-img');
const showcaseFrame = document.getElementById('showcase-frame');

function activateThumb(thumb) {
  thumbs.forEach(t => t.classList.remove('active'));
  thumb.classList.add('active');
  showcaseTitle.textContent = thumb.dataset.title;
  showcaseDesc.textContent = thumb.dataset.desc;
  if (showcaseImg && thumb.dataset.img) {
    showcaseFrame.classList.add('swapping');
    setTimeout(() => {
      showcaseImg.src = thumb.dataset.img;
      showcaseImg.alt = thumb.dataset.title;
      showcaseFrame.classList.remove('swapping');
    }, 200);
  }
}

thumbs.forEach(thumb => {
  thumb.addEventListener('click', () => activateThumb(thumb));
});

document.getElementById('showcase-prev')?.addEventListener('click', () => {
  const list = Array.from(thumbs);
  const i = list.findIndex(t => t.classList.contains('active'));
  const prev = list[(i - 1 + list.length) % list.length];
  activateThumb(prev);
});
document.getElementById('showcase-next')?.addEventListener('click', () => {
  const list = Array.from(thumbs);
  const i = list.findIndex(t => t.classList.contains('active'));
  const next = list[(i + 1) % list.length];
  activateThumb(next);
});

/* ============== FORMATS CAROUSEL ============== */
(async function initFormatsCarousel() {
  const track = document.getElementById('formats-track');
  if (!track) return;

  /* ---- AUTO-DETECT format images in assets/ ---- */
  /* Probes format-1.jpg, format-2.jpg, ... until a probe fails.
     Add a new image (e.g. format-18.jpg) to the assets folder and it will appear automatically.
     Tries jpg, jpeg, png, webp for flexibility. */
  function probe(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = src;
    });
  }

  async function findImageForIndex(i) {
    const exts = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG'];
    for (const ext of exts) {
      const path = `assets/format-${i}.${ext}`;
      if (await probe(path)) return path;
    }
    return null;
  }

  /* Categories cycle if there are more images than this list */
  const cats = ['Technology', 'AI Systems', 'Motivation', 'Corporate', 'Systems', 'Philosophy', 'Business', 'Finance', 'Collaboration'];

  const sources = [];
  let i = 1;
  let consecutiveMisses = 0;
  /* Allow up to 2 gaps (in case someone names files 1,2,4,5) but stop after that */
  while (consecutiveMisses < 3 && i <= 200) {
    const found = await findImageForIndex(i);
    if (found) {
      sources.push(found);
      consecutiveMisses = 0;
    } else {
      consecutiveMisses++;
    }
    i++;
  }

  /* Build tile DOM */
  sources.forEach((src, idx) => {
    const cat = cats[idx % cats.length];
    const tile = document.createElement('div');
    tile.className = 'format-tile';
    tile.dataset.index = idx;
    tile.dataset.title = `${cat} Design`;
    tile.dataset.cat = cat;
    tile.innerHTML = `
      <img src="${src}" alt="${cat} Design" />
      <div class="ft-overlay"><span class="ft-cat">${cat}</span><span class="ft-icon">⤢</span></div>
    `;
    track.appendChild(tile);
  });

  const tiles = track.querySelectorAll('.format-tile');
  const total = tiles.length;
  if (!total) return;

  const prevBtn = document.getElementById('formats-prev');
  const nextBtn = document.getElementById('formats-next');
  const dotsWrap = document.getElementById('formats-dots');

  let index = 0;

  function visibleCount() {
    const w = window.innerWidth;
    if (w <= 560) return 2;
    if (w <= 968) return 3;
    return 4;
  }

  function maxIndex() {
    return Math.max(0, total - visibleCount());
  }

  function update() {
    const tile = tiles[0];
    const tileWidth = tile.getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).gap) || 18;
    const offset = index * (tileWidth + gap);
    track.style.transform = `translate3d(${-offset}px, 0, 0)`;

    if (prevBtn) prevBtn.disabled = index <= 0;
    if (nextBtn) nextBtn.disabled = index >= maxIndex();

    document.querySelectorAll('.formats-dots .dot').forEach((d, i) => {
      d.classList.toggle('active', i === index);
    });
  }

  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    const max = maxIndex();
    for (let i = 0; i <= max; i++) {
      const dot = document.createElement('button');
      dot.className = 'dot';
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      dot.addEventListener('click', () => { index = i; update(); });
      dotsWrap.appendChild(dot);
    }
  }

  function go(delta) {
    index = Math.max(0, Math.min(maxIndex(), index + delta));
    update();
  }

  prevBtn && prevBtn.addEventListener('click', () => go(-1));
  nextBtn && nextBtn.addEventListener('click', () => go(1));

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      index = Math.min(index, maxIndex());
      buildDots();
      update();
    }, 150);
  });

  /* auto-advance every 4s, pause on hover; loop back to start at the end */
  let formatsAuto;
  function startFormatsAuto() {
    clearInterval(formatsAuto);
    formatsAuto = setInterval(() => {
      const max = maxIndex();
      index = index >= max ? 0 : index + 1;
      update();
    }, 4000);
  }
  function stopFormatsAuto() { clearInterval(formatsAuto); }

  track.parentElement.addEventListener('mouseenter', stopFormatsAuto);
  track.parentElement.addEventListener('mouseleave', startFormatsAuto);

  /* swipe */
  let formatsTouchStart = 0;
  track.parentElement.addEventListener('touchstart', (e) => { formatsTouchStart = e.touches[0].clientX; }, { passive: true });
  track.parentElement.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - formatsTouchStart;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  });

  buildDots();
  update();
  startFormatsAuto();

  /* ===== LIGHTBOX ===== */
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  const lbImg = document.getElementById('lb-img');
  const lbWrap = document.querySelector('.lb-imgwrap');
  const lbCat = document.getElementById('lb-cat');
  const lbTitle = document.getElementById('lb-title');
  const lbCounter = document.getElementById('lb-counter');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');

  let lbIndex = 0;

  function openLightbox(i) {
    lbIndex = i;
    showLb();
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-open');
  }

  function closeLightbox() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lb-open');
  }

  function showLb() {
    const tile = tiles[lbIndex];
    if (!tile) return;
    const img = tile.querySelector('img');
    const src = img?.getAttribute('src') || '';
    const title = tile.dataset.title || '';
    const cat = tile.dataset.cat || '';

    lbWrap.classList.add('swapping');
    setTimeout(() => {
      lbImg.src = src;
      lbImg.alt = title;
      lbCat.textContent = cat;
      lbTitle.textContent = title;
      lbCounter.textContent = `${lbIndex + 1} / ${total}`;
      lbWrap.classList.remove('swapping');
    }, 180);
  }

  function lbStep(delta) {
    lbIndex = (lbIndex + delta + total) % total;
    showLb();
  }

  tiles.forEach((tile) => {
    tile.addEventListener('click', () => {
      const i = parseInt(tile.dataset.index, 10);
      openLightbox(isNaN(i) ? 0 : i);
    });
  });

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => lbStep(-1));
  lbNext.addEventListener('click', () => lbStep(1));
  lb.querySelector('[data-lb-close]').addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') lbStep(-1);
    if (e.key === 'ArrowRight') lbStep(1);
  });

  /* swipe support */
  let touchStartX = 0;
  lb.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) lbStep(dx < 0 ? 1 : -1);
  });
})();

/* ============== CLIENT TESTIMONIALS CAROUSEL ============== */
(async function initTestimonialsCarousel() {
  const track = document.getElementById('ct-track');
  if (!track) return;

  /* ---- AUTO-DETECT client-testimonial images ---- */
  function probe(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = src;
    });
  }
  async function findImageForIndex(i) {
    const exts = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG'];
    for (const ext of exts) {
      const path = `assets/client-testimonial-${i}.${ext}`;
      if (await probe(path)) return path;
    }
    return null;
  }

  const sources = [];
  let i = 1;
  let consecutiveMisses = 0;
  while (consecutiveMisses < 3 && i <= 200) {
    const found = await findImageForIndex(i);
    if (found) {
      sources.push(found);
      consecutiveMisses = 0;
    } else {
      consecutiveMisses++;
    }
    i++;
  }

  sources.forEach((src, idx) => {
    const slide = document.createElement('div');
    slide.className = 'ct-slide';
    slide.innerHTML = `<img src="${src}" alt="Client testimonial ${idx + 1}" />`;
    track.appendChild(slide);
  });

  const slides = track.querySelectorAll('.ct-slide');
  const total = slides.length;
  if (!total) return;

  const prevBtn = document.getElementById('ct-prev');
  const nextBtn = document.getElementById('ct-next');
  const dotsWrap = document.getElementById('ct-dots');

  let index = 0;

  function update() {
    track.style.transform = `translate3d(${-index * 100}%, 0, 0)`;
    slides.forEach((s, i) => s.classList.toggle('active', i === index));
    if (prevBtn) prevBtn.disabled = index <= 0;
    if (nextBtn) nextBtn.disabled = index >= total - 1;
    document.querySelectorAll('.ct-dots .dot').forEach((d, i) => {
      d.classList.toggle('active', i === index);
    });
  }

  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('button');
      dot.className = 'dot';
      dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
      dot.addEventListener('click', () => { index = i; update(); });
      dotsWrap.appendChild(dot);
    }
  }

  function go(delta) {
    index = Math.max(0, Math.min(total - 1, index + delta));
    update();
  }

  prevBtn && prevBtn.addEventListener('click', () => go(-1));
  nextBtn && nextBtn.addEventListener('click', () => go(1));

  /* keyboard arrows when section is in view */
  document.addEventListener('keydown', (e) => {
    const rect = track.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    }
  });

  /* swipe */
  let touchStart = 0;
  track.parentElement.addEventListener('touchstart', (e) => { touchStart = e.touches[0].clientX; }, { passive: true });
  track.parentElement.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStart;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  });

  /* auto-advance every 6s, pause on hover */
  let auto = setInterval(() => {
    index = (index + 1) % total;
    update();
  }, 6000);
  track.parentElement.addEventListener('mouseenter', () => clearInterval(auto));
  track.parentElement.addEventListener('mouseleave', () => {
    auto = setInterval(() => {
      index = (index + 1) % total;
      update();
    }, 6000);
  });

  buildDots();
  update();
})();

/* ============== COMMUNITY RESPONSE CAROUSEL ============== */
(async function initCommunityCarousel() {
  const track = document.getElementById('cr-track');
  if (!track) return;

  /* ---- AUTO-DETECT community-*.png|jpg|webp images ---- */
  function probe(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = src;
    });
  }
  async function findImageForIndex(i) {
    const exts = ['png', 'jpg', 'jpeg', 'webp', 'PNG', 'JPG', 'JPEG'];
    for (const ext of exts) {
      const path = `assets/community-${i}.${ext}`;
      if (await probe(path)) return path;
    }
    return null;
  }
  const sources = [];
  let idx = 1;
  let consecutiveMisses = 0;
  while (consecutiveMisses < 3 && idx <= 200) {
    const found = await findImageForIndex(idx);
    if (found) {
      sources.push(found);
      consecutiveMisses = 0;
    } else {
      consecutiveMisses++;
    }
    idx++;
  }
  sources.forEach((src, i) => {
    const card = document.createElement('div');
    card.className = 'cr-card';
    card.innerHTML = `<img src="${src}" alt="LinkedIn comment ${i + 1}" />`;
    track.appendChild(card);
  });

  const cards = track.querySelectorAll('.cr-card');
  const total = cards.length;
  if (!total) return;
  const prevBtn = document.getElementById('cr-prev');
  const nextBtn = document.getElementById('cr-next');
  const bar = document.getElementById('cr-bar');
  const dotsWrap = document.getElementById('cr-dots');

  let index = 0;

  function getCardWidth() {
    const card = cards[0];
    const gap = parseFloat(getComputedStyle(track).gap) || 28;
    return card.getBoundingClientRect().width + gap;
  }

  function update() {
    const card = cards[0];
    const cardWidth = card.getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).gap) || 32;
    const cardW = cardWidth + gap;
    const viewport = track.parentElement.getBoundingClientRect().width;
    /* center the active card within the viewport */
    const offset = (index * cardW) - (viewport / 2 - cardWidth / 2);
    track.style.transform = `translate3d(${-offset}px, 0, 0)`;

    cards.forEach((c, i) => c.classList.toggle('active', i === index));

    if (bar) bar.style.width = `${((index + 1) / total) * 100}%`;
    if (prevBtn) prevBtn.disabled = index <= 0;
    if (nextBtn) nextBtn.disabled = index >= total - 1;

    document.querySelectorAll('.cr-dots .dot').forEach((d, i) => {
      d.classList.toggle('active', i === index);
    });
  }

  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('button');
      dot.className = 'dot';
      dot.setAttribute('aria-label', `Go to comment ${i + 1}`);
      dot.addEventListener('click', () => { index = i; update(); });
      dotsWrap.appendChild(dot);
    }
  }

  function go(delta) {
    index = Math.max(0, Math.min(total - 1, index + delta));
    update();
  }

  prevBtn && prevBtn.addEventListener('click', () => go(-1));
  nextBtn && nextBtn.addEventListener('click', () => go(1));

  cards.forEach((card, i) => {
    card.addEventListener('click', () => { index = i; update(); });
  });

  /* swipe */
  let touchStart = 0;
  track.parentElement.addEventListener('touchstart', (e) => { touchStart = e.touches[0].clientX; }, { passive: true });
  track.parentElement.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStart;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  });

  /* auto-advance every 5s, pause on hover */
  let auto = setInterval(() => {
    index = (index + 1) % total;
    update();
  }, 5000);
  track.parentElement.addEventListener('mouseenter', () => clearInterval(auto));
  track.parentElement.addEventListener('mouseleave', () => {
    auto = setInterval(() => {
      index = (index + 1) % total;
      update();
    }, 5000);
  });

  let resizeT;
  window.addEventListener('resize', () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(update, 150);
  });

  buildDots();
  /* start centered on the first item after layout settles */
  setTimeout(update, 50);
  window.addEventListener('load', update);
})();

/* ============== MOBILE NAV TOGGLE ============== */
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
navToggle?.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

/* ============== SUBTLE PARALLAX ON HERO ============== */
const heroRight = document.querySelector('.hero-right');
window.addEventListener('mousemove', (e) => {
  if (!heroRight) return;
  const x = (e.clientX / window.innerWidth - 0.5) * 14;
  const y = (e.clientY / window.innerHeight - 0.5) * 14;
  heroRight.style.transform = `translate3d(${x}px, ${y}px, 0)`;
});

/* ============== STAGGER METRIC COUNTERS ============== */
function animateCount(el) {
  const text = el.textContent.trim();
  const match = text.match(/^(\d+)(.*)$/);
  if (!match) return;
  const target = parseInt(match[1], 10);
  const suffix = match[2];
  let current = 0;
  const step = Math.max(1, Math.floor(target / 40));
  const tick = () => {
    current = Math.min(target, current + step);
    el.textContent = current + suffix;
    if (current < target) requestAnimationFrame(tick);
  };
  tick();
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      animateCount(e.target);
      counterObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.4 });

document.querySelectorAll('.profile-metrics strong, .mini-stats strong').forEach(el => counterObserver.observe(el));

/* ============== CONTACT FORM — fully automatic delivery via Web3Forms ============== */
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = document.getElementById('form-status');
  const submitBtn = document.getElementById('contact-submit');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = new FormData(form);
    if (data.get('botcheck')) return; /* honeypot */

    const accessKey = (data.get('access_key') || '').toString().trim();
    const isConfigured = accessKey && accessKey !== 'YOUR_ACCESS_KEY_HERE';

    if (!isConfigured) {
      status.innerHTML = '⚠ The contact form needs a Web3Forms access key. Get one free at <a href="https://web3forms.com" target="_blank" rel="noopener noreferrer">web3forms.com</a> and paste it into the form.';
      status.className = 'form-status error';
      status.hidden = false;
      console.warn('[contact-form] Web3Forms access_key not set');
      return;
    }

    submitBtn.disabled = true;
    const originalLabel = submitBtn.textContent;
    submitBtn.textContent = 'Sending…';
    status.hidden = true;
    status.className = 'form-status';

    /* Collect every access key on the form (access_key, access_key_2, ...) */
    const keys = [];
    form.querySelectorAll('input[name^="access_key"]').forEach(input => {
      const v = (input.value || '').trim();
      if (v && v !== 'YOUR_ACCESS_KEY_HERE' && v !== 'CHANDAN_ACCESS_KEY_HERE') {
        keys.push(v);
      }
    });

    if (!keys.length) {
      status.innerHTML = '⚠ The contact form needs a Web3Forms access key.';
      status.className = 'form-status error';
      status.hidden = false;
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
      return;
    }

    try {
      /* Fire one independent submission per access key — both inboxes get a fresh email */
      const responses = await Promise.all(keys.map(key => {
        const fd = new FormData(form);
        /* Override access_key with this iteration's key */
        fd.set('access_key', key);
        /* Strip the secondary key field from the payload */
        fd.delete('access_key_2');
        return fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: fd,
          headers: { 'Accept': 'application/json' }
        }).then(async (res) => {
          let body = null;
          try { body = await res.clone().json(); } catch (_) {}
          console.log('[contact-form] response for key', key.slice(0, 8) + '…', { ok: res.ok, body });
          return { res, body };
        });
      }));

      const allOk = responses.every(r => r.res.ok && r.body && r.body.success);
      if (allOk) {
        status.textContent = '✓ Thanks! Your message has been delivered to Atul & Chandan. We will get back to you within 24 hours.';
        status.className = 'form-status success';
        status.hidden = false;
        form.reset();
      } else {
        const partialOk = responses.some(r => r.res.ok && r.body && r.body.success);
        if (partialOk) {
          status.textContent = '✓ Your message has been sent. We will get back to you within 24 hours.';
          status.className = 'form-status success';
          status.hidden = false;
          form.reset();
        } else {
          throw new Error('All submissions failed');
        }
      }
    } catch (err) {
      console.error('[contact-form] error:', err);
      status.innerHTML = '✗ Something went wrong. Please email us directly at <a href="mailto:Raghavuday05@gmail.com">Raghavuday05@gmail.com</a> or <a href="mailto:chandankumardoctor@gmail.com">chandankumardoctor@gmail.com</a>';
      status.className = 'form-status error';
      status.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  });
})();
