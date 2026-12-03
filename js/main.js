// Single-page portfolio scripts: scroll-spy, sliding nav underline, progress bar,
// scroll-triggered reveals, Home typewriter/counters, Projects filter/lightbox, Contact form.
document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Header Scroll State, Scroll Progress Bar & Back-to-Top (after 500px)
  const header = document.querySelector('.site-header');
  const progressBar = document.getElementById('scroll-progress-bar');
  const backToTop = document.getElementById('back-to-top');

  // 2. Navigation, Mobile Drawer (< 900px) & Sliding Active Underline
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  const navIndicator = document.getElementById('nav-indicator');
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const sections = navAnchors
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  let currentActiveId = 'home';

  function moveNavIndicator(activeAnchor) {
    if (!navIndicator || !navLinks || !activeAnchor) return;
    if (window.innerWidth < 900) {
      navIndicator.style.opacity = '0';
      return;
    }
    const pad = 11;
    const width = Math.max(16, activeAnchor.offsetWidth - pad * 2);
    const left = activeAnchor.offsetLeft + pad;
    navIndicator.style.width = `${width}px`;
    navIndicator.style.transform = `translateX(${left}px)`;
    navIndicator.style.opacity = '1';
  }

  function setActiveNav(id) {
    if (!id) return;
    currentActiveId = id;
    let activeAnchor = null;
    navAnchors.forEach((a) => {
      const match = a.getAttribute('href') === `#${id}`;
      a.classList.toggle('active', match);
      if (match) {
        a.setAttribute('aria-current', 'location');
        activeAnchor = a;
      } else {
        a.removeAttribute('aria-current');
      }
    });
    if (activeAnchor) moveNavIndicator(activeAnchor);
  }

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

    navAnchors.forEach((a) => {
      a.addEventListener('click', () => {
        setMenuOpen(false);
        const targetId = (a.getAttribute('href') || '').replace(/^#/, '');
        if (targetId) setActiveNav(targetId);
      });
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
    const onMq = (e) => {
      if (e.matches) setMenuOpen(false);
      setActiveNav(currentActiveId);
    };
    if (desktopMq.addEventListener) desktopMq.addEventListener('change', onMq);
  }

  // Scroll-spy using IntersectionObserver + top/bottom boundary handling
  if (sections.length && 'IntersectionObserver' in window) {
    const visibleMap = new Map();
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleMap.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        if (window.scrollY < 60) {
          setActiveNav('home');
          return;
        }
        const atBottom =
          window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
        if (atBottom) {
          setActiveNav(sections[sections.length - 1].id);
          return;
        }

        // Pick the section currently occupying the upper-middle band of the viewport
        for (const sec of sections) {
          if ((visibleMap.get(sec.id) || 0) > 0) {
            setActiveNav(sec.id);
            return;
          }
        }
      },
      { rootMargin: '-22% 0px -58% 0px', threshold: [0, 0.1, 0.25] }
    );

    sections.forEach((sec) => spyObserver.observe(sec));
  }

  function onScrollUpdate() {
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

    if (progressBar) progressBar.style.width = `${pct}%`;
    if (header) header.classList.toggle('is-scrolled', scrollY > 18);
    if (backToTop) backToTop.classList.toggle('is-visible', scrollY > 500);

    // Keep top/bottom scroll-spy exact
    if (scrollY < 60 && currentActiveId !== 'home') {
      setActiveNav('home');
    } else if (docHeight > 0 && scrollY >= docHeight - 20 && sections.length) {
      const lastId = sections[sections.length - 1].id;
      if (currentActiveId !== lastId) setActiveNav(lastId);
    }
  }

  window.addEventListener('scroll', onScrollUpdate, { passive: true });
  window.addEventListener('resize', () => setActiveNav(currentActiveId), { passive: true });
  onScrollUpdate();
  setActiveNav('home');
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => setActiveNav(currentActiveId));
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  // 3. Scroll-Triggered Section Reveals (once per section, 80ms stagger)
  function revealSection(sec) {
    if (!sec || sec.classList.contains('is-visible')) return;
    sec.classList.add('is-visible');
    const items = sec.querySelectorAll('.reveal');
    const tags = sec.querySelectorAll('.tag-pop');

    if (prefersReducedMotion) {
      items.forEach((el) => el.classList.add('is-shown'));
      tags.forEach((el) => el.classList.add('is-shown'));
      return;
    }

    items.forEach((el, idx) => {
      setTimeout(() => el.classList.add('is-shown'), Math.min(idx, 10) * 80);
    });
    tags.forEach((el, idx) => {
      setTimeout(() => el.classList.add('is-shown'), 120 + Math.min(idx, 16) * 35);
    });
  }

  const allSections = Array.from(document.querySelectorAll('section.section'));
  if (allSections.length) {
    revealSection(allSections[0]); // Reveal Home immediately
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
      const revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              revealSection(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
      );
      allSections.slice(1).forEach((sec) => revealObserver.observe(sec));
    } else {
      allSections.forEach(revealSection);
    }
  }

  // 4. Home Animations: Single-Run Typewriter, Role Cycler & Stat Counters
  const typedEl = document.getElementById('typed-intro');
  const cursorEl = document.getElementById('type-cursor');
  if (typedEl) {
    const sentence = 'Building modern web and mobile experiences with clean code and creative thinking.';
    if (prefersReducedMotion) {
      typedEl.textContent = sentence;
      if (cursorEl) cursorEl.classList.add('is-done');
    } else {
      let i = 0;
      const tick = () => {
        i += 1;
        typedEl.textContent = sentence.slice(0, i);
        if (i < sentence.length) {
          setTimeout(tick, 34);
        } else if (cursorEl) {
          setTimeout(() => cursorEl.classList.add('is-done'), 400);
        }
      };
      setTimeout(tick, 240);
    }
  }

  const roleEl = document.getElementById('hero-role');
  if (roleEl && !prefersReducedMotion) {
    const roles = ['Full-stack developer', 'Android developer', 'Business analyst intern'];
    let roleIdx = 0;
    setInterval(() => {
      roleEl.classList.add('is-swapping');
      setTimeout(() => {
        roleIdx = (roleIdx + 1) % roles.length;
        roleEl.textContent = roles[roleIdx];
        roleEl.classList.remove('is-swapping');
      }, 240);
    }, 3000);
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
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target + suffix;
      };
      el.textContent = '0' + suffix;
      requestAnimationFrame(step);
    });
  }

  // 5. Projects Filters (All / Web / Android) & Accessible Lightbox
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

  // 6. Contact Form (Google Apps Script Web App via js/config.js)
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
