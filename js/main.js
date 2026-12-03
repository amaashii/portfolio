// Multi-page portfolio scripts (built from scratch — no hash routing, no scroll locks)
document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mobile Hamburger Menu (< 900px: closes on link tap, outside tap, Escape)
  const header = document.querySelector('.site-header');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');

  function setMenuOpen(open) {
    if (!hamburger || !navLinks) return;
    navLinks.classList.toggle('is-open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.textContent = open ? '✕' : '☰';
  }

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      setMenuOpen(!navLinks.classList.contains('is-open'));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (e) => {
      if (navLinks.classList.contains('is-open') && header && !header.contains(e.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
        setMenuOpen(false);
        hamburger.focus();
      }
    });

    const desktopMq = window.matchMedia('(min-width: 900px)');
    const onResize = (e) => { if (e.matches) setMenuOpen(false); };
    if (desktopMq.addEventListener) desktopMq.addEventListener('change', onResize);
  }

  // 2. Staggered Page Content Reveal on Load (80ms per item)
  const staggerItems = document.querySelectorAll('.stagger');
  if (prefersReducedMotion) {
    staggerItems.forEach((el) => el.classList.add('is-shown'));
  } else {
    requestAnimationFrame(() => {
      staggerItems.forEach((el, index) => {
        setTimeout(() => el.classList.add('is-shown'), 40 + Math.min(index, 10) * 80);
      });
    });
  }

  // 3. Home Page: Single-Run Typewriter, Role Line & Stats Counters
  const typedEl = document.getElementById('typed-intro');
  const cursorEl = document.getElementById('type-cursor');
  if (typedEl) {
    const sentence = 'Building modern web and mobile experiences with clean code and creative thinking.';
    if (prefersReducedMotion) {
      typedEl.textContent = sentence;
      if (cursorEl) cursorEl.classList.add('is-done');
    } else {
      let i = 0;
      const typeNext = () => {
        i += 1;
        typedEl.textContent = sentence.slice(0, i);
        if (i < sentence.length) {
          setTimeout(typeNext, 34);
        } else if (cursorEl) {
          setTimeout(() => cursorEl.classList.add('is-done'), 400);
        }
      };
      setTimeout(typeNext, 260);
    }
  }

  const roleEl = document.getElementById('hero-role');
  if (roleEl && !prefersReducedMotion) {
    const roles = ['Full-Stack Developer', 'MERN Stack Engineer', 'Android Developer', 'Software Builder'];
    let roleIdx = 0;
    setInterval(() => {
      roleEl.classList.add('is-swapping');
      setTimeout(() => {
        roleIdx = (roleIdx + 1) % roles.length;
        roleEl.textContent = roles[roleIdx];
        roleEl.classList.remove('is-swapping');
      }, 250);
    }, 3200);
  }

  const counters = document.querySelectorAll('[data-counter]');
  if (counters.length) {
    counters.forEach((el) => {
      const target = parseInt(el.getAttribute('data-counter'), 10) || 0;
      const suffix = el.getAttribute('data-suffix') || '';
      if (prefersReducedMotion || target <= 1) {
        el.textContent = target + suffix;
        return;
      }
      const duration = 850;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target + suffix;
      };
      el.textContent = '0' + suffix;
      requestAnimationFrame(step);
    });
  }

  // 4. Back-to-Top Button (appears after 400px scroll)
  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    const syncBackToTop = () => {
      backToTop.classList.toggle('is-visible', window.scrollY > 400);
    };
    window.addEventListener('scroll', syncBackToTop, { passive: true });
    syncBackToTop();
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  // 5. Projects Page: Filters (All / Web / Android) & Accessible Lightbox
  const projectsGrid = document.getElementById('projects-grid');
  const featuredCard = document.querySelector('.featured-card');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = projectsGrid ? Array.from(projectsGrid.querySelectorAll('.project-card')) : [];
  const allProjectEls = Array.from(document.querySelectorAll('[data-project-title]'));

  allProjectEls.forEach((card) => {
    const img = card.querySelector('.thumb-btn img');
    const fallback = card.querySelector('.thumb-fallback');
    if (img && fallback && img.complete && img.naturalWidth === 0) {
      img.hidden = true;
      fallback.classList.add('is-visible');
    }
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter') || 'all';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      if (featuredCard) {
        featuredCard.classList.toggle('is-filtered-out', filter !== 'all');
      }
      projectCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-filtered-out', !match);
        if (match) card.classList.add('is-shown');
      });
    });
  });

  const lightbox = document.getElementById('lightbox');
  if (lightbox && allProjectEls.length) {
    const lbBackdrop = document.getElementById('lb-backdrop');
    const lbClose = document.getElementById('lb-close');
    const lbPrev = document.getElementById('lb-prev');
    const lbNext = document.getElementById('lb-next');
    const lbStage = document.getElementById('lb-stage');
    const lbImg = document.getElementById('lb-img');
    const lbCaption = document.getElementById('lb-caption');
    const lbCounter = document.getElementById('lb-counter');

    let lbOpen = false;
    let lbItems = [];
    let lbIndex = 0;
    let lbOpener = null;

    const renderLightbox = () => {
      if (!lbItems.length || !lbImg) return;
      const item = lbItems[lbIndex];
      lbImg.src = item.src;
      lbImg.alt = item.alt;
      if (lbCaption) lbCaption.textContent = item.title;
      if (lbCounter) lbCounter.textContent = `${lbIndex + 1} / ${lbItems.length}`;
      const multi = lbItems.length > 1;
      if (lbPrev) lbPrev.hidden = !multi;
      if (lbNext) lbNext.hidden = !multi;
    };

    const closeLightbox = (restoreFocus) => {
      if (!lbOpen) return;
      lbOpen = false;
      lightbox.hidden = true;
      if (restoreFocus && lbOpener && typeof lbOpener.focus === 'function') {
        lbOpener.focus();
      }
      lbOpener = null;
    };

    const stepLightbox = (delta) => {
      if (!lbOpen || lbItems.length <= 1) return;
      lbIndex = (lbIndex + delta + lbItems.length) % lbItems.length;
      renderLightbox();
    };

    allProjectEls.forEach((card) => {
      const btn = card.querySelector('.thumb-btn');
      if (!btn) return;
      btn.addEventListener('click', () => {
        const clickedImg = btn.querySelector('img');
        if (!clickedImg || clickedImg.hidden || (clickedImg.complete && clickedImg.naturalWidth === 0)) return;

        lbItems = [];
        lbIndex = 0;
        allProjectEls.forEach((el) => {
          if (el.classList.contains('is-filtered-out')) return;
          const img = el.querySelector('.thumb-btn img');
          if (!img || img.hidden || (img.complete && img.naturalWidth === 0)) return;
          if (el === card) lbIndex = lbItems.length;
          lbItems.push({
            src: img.getAttribute('src'),
            alt: img.getAttribute('alt') || el.dataset.projectTitle || 'Project screenshot',
            title: el.dataset.projectTitle || 'Project',
          });
        });

        if (!lbItems.length) return;
        lbOpener = btn;
        lbOpen = true;
        lightbox.hidden = false;
        renderLightbox();
        if (lbClose) lbClose.focus();
      });
    });

    if (lbClose) lbClose.addEventListener('click', () => closeLightbox(true));
    if (lbBackdrop) lbBackdrop.addEventListener('click', () => closeLightbox(true));
    if (lbPrev) lbPrev.addEventListener('click', () => stepLightbox(-1));
    if (lbNext) lbNext.addEventListener('click', () => stepLightbox(1));

    document.addEventListener('keydown', (e) => {
      if (!lbOpen) return;
      if (e.key === 'Escape') { e.preventDefault(); closeLightbox(true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1); }
      else if (e.key === 'Tab') {
        const focusables = Array.from(lightbox.querySelectorAll('button:not([hidden])'));
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    if (lbStage) {
      let startX = 0;
      let startY = 0;
      lbStage.addEventListener('touchstart', (e) => {
        if (!e.touches.length) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      }, { passive: true });
      lbStage.addEventListener('touchend', (e) => {
        if (!e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          stepLightbox(dx < 0 ? 1 : -1);
        }
      }, { passive: true });
    }
  }

  // 6. Contact Page: Google Apps Script Form
  const form = document.getElementById('contact-form');
  if (form) {
    const config = window.SITE_CONFIG || {};
    const sendBtn = document.getElementById('send-btn');
    const statusEl = document.getElementById('form-status');
    const thanksEl = document.getElementById('thanks');
    const againBtn = document.getElementById('again');

    const isValid = () => {
      const nameVal = (form.elements.name && form.elements.name.value || '').trim();
      const emailVal = (form.elements.email && form.elements.email.value || '').trim();
      const msgVal = (form.elements.message && form.elements.message.value || '').trim();
      return Boolean(nameVal && emailVal && msgVal && form.checkValidity());
    };

    form.addEventListener('input', () => {
      if (form.classList.contains('was-validated') && isValid()) {
        form.classList.remove('was-validated');
        statusEl.textContent = '';
        statusEl.classList.remove('is-error');
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      statusEl.textContent = '';
      statusEl.classList.remove('is-error');
      if (!isValid()) {
        form.classList.add('was-validated');
        statusEl.textContent = 'Please fill in all fields with a valid email.';
        statusEl.classList.add('is-error');
        return;
      }
      sendBtn.disabled = true;
      sendBtn.textContent = 'Sending...';
      fetch(config.scriptUrl, { method: 'POST', body: new URLSearchParams(new FormData(form)) })
        .then((res) => res.json())
        .then((data) => {
          if (!data || data.success !== true) throw new Error('failed');
          form.hidden = true;
          if (thanksEl) thanksEl.hidden = false;
          form.reset();
        })
        .catch(() => {
          statusEl.textContent = 'Could not send your message right now. Please try again or use the Email button.';
          statusEl.classList.add('is-error');
        })
        .finally(() => {
          sendBtn.disabled = false;
          sendBtn.textContent = 'Send message';
        });
    });

    if (againBtn) {
      againBtn.addEventListener('click', () => {
        if (thanksEl) thanksEl.hidden = true;
        form.hidden = false;
        form.classList.remove('was-validated');
        statusEl.textContent = '';
        statusEl.classList.remove('is-error');
      });
    }
  }
});
