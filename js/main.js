// Single-page portfolio scripts: scroll-spy, sliding nav underline, progress bar,
// scroll-triggered reveals, Home typewriter/counters, Projects filter/lightbox, Contact form.
document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Header Height Sync, Scroll State, Progress Bar & Back-to-Top (after 500px)
  const header = document.querySelector('header.site-header');
  const progressBar = document.getElementById('scroll-progress-bar');
  const backToTop = document.getElementById('back-to-top');

  function syncHeaderHeight() {
    const h = header ? header.offsetHeight : 62;
    document.documentElement.style.setProperty('--header-h', `${h}px`);
    return h;
  }
  syncHeaderHeight();

  // 2. Button-Based Navigation, Mobile Drawer (< 900px) & Sliding Active Underline
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  const navIndicator = document.getElementById('nav-indicator');
  const navButtons = Array.from(document.querySelectorAll('.nav-links .nav-btn[data-target]'));
  const targetButtons = Array.from(document.querySelectorAll('button[data-target]'));
  const sections = navButtons
    .map((btn) => document.getElementById(btn.dataset.target))
    .filter(Boolean);

  let currentActiveId = 'home';

  function moveNavIndicator(activeBtn) {
    if (!navIndicator || !navLinks || !activeBtn) return;
    if (window.innerWidth < 900) {
      navIndicator.style.opacity = '0';
      return;
    }
    const pad = 11;
    const width = Math.max(16, activeBtn.offsetWidth - pad * 2);
    const left = activeBtn.offsetLeft + pad;
    navIndicator.style.width = `${width}px`;
    navIndicator.style.transform = `translateX(${left}px)`;
    navIndicator.style.opacity = '1';
  }

  function setActiveNav(id) {
    if (!id) return;
    currentActiveId = id;
    let activeBtn = null;
    navButtons.forEach((btn) => {
      const match = btn.dataset.target === id;
      btn.classList.toggle('active', match);
      if (match) {
        btn.setAttribute('aria-current', 'true');
        activeBtn = btn;
      } else {
        btn.removeAttribute('aria-current');
      }
    });
    if (activeBtn) moveNavIndicator(activeBtn);
  }

  function setMenuOpen(open) {
    if (!hamburger || !navLinks) return;
    navLinks.classList.toggle('is-open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.textContent = open ? '✕' : '☰';
  }

  function scrollToSection(targetId) {
    if (!targetId) return;
    const section = document.getElementById(targetId);
    if (!section) return;

    setMenuOpen(false);
    setActiveNav(targetId);

    // Keep address bar clean with no hash
    if (window.location.hash) {
      try {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (e) {}
    }

    const behavior = prefersReducedMotion ? 'auto' : 'smooth';
    if (targetId === 'home') {
      window.scrollTo({ top: 0, behavior });
    } else {
      const headerHeight = syncHeaderHeight();
      const targetTop = Math.max(
        0,
        Math.round(section.getBoundingClientRect().top + window.scrollY - headerHeight)
      );
      window.scrollTo({ top: targetTop, behavior });
    }

    const heading = section.querySelector('h1, h2');
    if (heading && typeof heading.focus === 'function') {
      heading.focus({ preventScroll: true });
    }
  }

  targetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      scrollToSection(btn.dataset.target);
    });
  });

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      setMenuOpen(!navLinks.classList.contains('is-open'));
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
      syncHeaderHeight();
      setActiveNav(currentActiveId);
    };
    if (desktopMq.addEventListener) desktopMq.addEventListener('change', onMq);
  }

  // Scroll-spy: highlights the section covering the middle of the screen
  function computeActiveSectionByScroll() {
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    if (scrollY < 40) return 'home';
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight > 0 && scrollY >= docHeight - 20 && sections.length) {
      return sections[sections.length - 1].id;
    }
    const probeLine = scrollY + window.innerHeight * 0.48;
    let activeId = sections[0] ? sections[0].id : 'home';
    for (const sec of sections) {
      if (sec.offsetTop <= probeLine) {
        activeId = sec.id;
      } else {
        break;
      }
    }
    return activeId;
  }

  if (sections.length && 'IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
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

    const activeId = computeActiveSectionByScroll();
    if (activeId && activeId !== currentActiveId) {
      setActiveNav(activeId);
    }
  }

  window.addEventListener('scroll', onScrollUpdate, { passive: true });
  window.addEventListener('resize', () => {
    syncHeaderHeight();
    setActiveNav(currentActiveId);
  }, { passive: true });
  onScrollUpdate();
  setActiveNav('home');
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      syncHeaderHeight();
      setActiveNav(currentActiveId);
    });
  }

  // If opened via direct hash link (e.g. /#projects), align cleanly without double offset
  const initialHash = (window.location.hash || '').replace(/^#/, '').toLowerCase().trim();
  if (initialHash && initialHash !== 'home' && document.getElementById(initialHash)) {
    requestAnimationFrame(() => {
      const sec = document.getElementById(initialHash);
      const headerHeight = syncHeaderHeight();
      const targetTop = Math.max(0, Math.round(sec.getBoundingClientRect().top + window.scrollY - headerHeight));
      window.scrollTo({ top: targetTop, behavior: 'auto' });
      setActiveNav(initialHash);
    });
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      scrollToSection('home');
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
      allSections.slice(1).forEach(revealSection);
    }
  }

  // 4. Home Hero Animations (started immediately if intro is skipped, or after intro closes)
  const heroNameEl = document.getElementById('hero-name');
  if (heroNameEl) {
    const rawName = heroNameEl.textContent.trim();
    heroNameEl.textContent = '';
    let charIndex = 0;
    rawName.split(' ').forEach((word) => {
      const wordSpan = document.createElement('span');
      wordSpan.className = 'name-word';
      wordSpan.setAttribute('aria-hidden', 'true');
      for (const ch of word) {
        const chSpan = document.createElement('span');
        chSpan.className = 'name-char';
        chSpan.style.setProperty('--char-i', String(charIndex));
        chSpan.textContent = ch;
        wordSpan.appendChild(chSpan);
        charIndex += 1;
      }
      heroNameEl.appendChild(wordSpan);
    });
  }

  let heroStarted = false;
  function startHeroAnimations() {
    if (heroStarted) return;
    heroStarted = true;

    if (allSections.length) revealSection(allSections[0]);
    if (heroNameEl) heroNameEl.classList.add('is-animating');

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
        setTimeout(tick, 220);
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
  }

  // 4b. Welcome Intro Overlay Controller (first visit per browser session on Home)
  const introEl = document.getElementById('welcome-intro');
  const introSkipBtn = document.getElementById('intro-skip');
  const shouldShowIntro = Boolean(
    introEl && document.documentElement.classList.contains('intro-active')
  );

  if (!shouldShowIntro) {
    document.documentElement.classList.remove('intro-active');
    if (introEl) {
      introEl.classList.add('is-gone');
      introEl.setAttribute('aria-hidden', 'true');
    }
    startHeroAnimations();
  } else {
    let introClosed = false;
    let autoTimer = null;
    let finishTimer = null;

    try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}

    function onIntroKeydown(e) {
      if (introClosed) return;
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        closeIntro();
      } else if (e.key === 'Tab' && introSkipBtn) {
        e.preventDefault();
        introSkipBtn.focus();
      }
    }

    function finishIntro() {
      if (finishTimer) {
        clearTimeout(finishTimer);
        finishTimer = null;
      }
      document.documentElement.classList.remove('intro-active');
      document.documentElement.classList.add('intro-hidden');
      introEl.classList.add('is-gone');
      introEl.setAttribute('aria-hidden', 'true');
      if (heroNameEl && typeof heroNameEl.focus === 'function') {
        heroNameEl.focus({ preventScroll: true });
      }
      startHeroAnimations();
    }

    function closeIntro() {
      if (introClosed) return;
      introClosed = true;

      if (autoTimer) {
        clearTimeout(autoTimer);
        autoTimer = null;
      }
      if (finishTimer) {
        clearTimeout(finishTimer);
        finishTimer = null;
      }

      document.removeEventListener('keydown', onIntroKeydown);
      try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}

      // Always unlock scrolling as soon as intro closes
      document.documentElement.classList.remove('intro-active');

      if (prefersReducedMotion) {
        finishIntro();
      } else {
        introEl.classList.add('is-closing');
        finishTimer = setTimeout(finishIntro, 700);
      }
    }

    document.addEventListener('keydown', onIntroKeydown);
    if (introSkipBtn) {
      introSkipBtn.addEventListener('click', closeIntro);
      introSkipBtn.focus();
    }

    const autoDuration = prefersReducedMotion ? 2000 : 3500;
    introEl.classList.add('is-running');
    autoTimer = setTimeout(closeIntro, autoDuration);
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

  function syncProjectGridSpans() {
    projectCards.forEach((c) => {
      c.classList.remove('span-tab-full', 'span-desk-half', 'span-desk-full');
    });
    const visible = projectCards.filter((c) => !c.classList.contains('is-filtered-out'));
    const len = visible.length;
    if (!len) return;
    if (len % 2 === 1) {
      visible[len - 1].classList.add('span-tab-full');
    }
    if (len % 3 === 1) {
      visible[len - 1].classList.add('span-desk-full');
    } else if (len % 3 === 2) {
      visible[len - 2].classList.add('span-desk-half');
      visible[len - 1].classList.add('span-desk-half');
    }
  }
  syncProjectGridSpans();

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
      syncProjectGridSpans();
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
      const formParams = new URLSearchParams(new FormData(form));
      formParams.set('type', 'contact');
      fetch(config.scriptUrl, { method: 'POST', body: formParams })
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

  // 7. CV Request Modal & Form (Google Apps Script Web App via js/config.js)
  const requestCvBtn = document.getElementById('request-cv-btn');
  const cvModal = document.getElementById('cv-modal');
  const cvBackdrop = document.getElementById('cv-modal-backdrop');
  const cvCloseBtn = document.getElementById('cv-modal-close');
  const cvCancelBtn = document.getElementById('cv-cancel-btn');
  const cvDoneBtn = document.getElementById('cv-done-btn');
  const cvForm = document.getElementById('cv-request-form');
  const cvSendBtn = document.getElementById('cv-send-btn');
  const cvStatusEl = document.getElementById('cv-form-status');
  const cvThanksEl = document.getElementById('cv-thanks');
  const cvReasonSelect = document.getElementById('cv-reason');
  const cvOtherWrap = document.getElementById('cv-other-wrap');
  const cvOtherInput = document.getElementById('cv-other-reason');
  const cvOtherCounter = document.getElementById('cv-other-counter');

  if (requestCvBtn && cvModal && cvForm) {
    const config = window.SITE_CONFIG || {};
    let cvModalOpen = false;

    const updateOtherCounter = () => {
      if (!cvOtherInput || !cvOtherCounter) return;
      if (cvOtherInput.value.length > 100) {
        cvOtherInput.value = cvOtherInput.value.slice(0, 100);
      }
      const len = cvOtherInput.value.length;
      cvOtherCounter.textContent = `${len} / 100`;
      cvOtherCounter.classList.toggle('is-low', 100 - len < 20);
    };

    const syncOtherField = (shouldFocus) => {
      if (!cvReasonSelect || !cvOtherWrap || !cvOtherInput) return;
      const isOther = cvReasonSelect.value === 'Other';
      cvOtherWrap.hidden = !isOther;
      cvOtherInput.required = isOther;
      if (!isOther) {
        cvOtherInput.value = '';
        cvOtherInput.classList.remove('is-invalid');
      }
      updateOtherCounter();
      if (isOther && shouldFocus) {
        cvOtherInput.focus();
      }
    };

    const resetCvModalState = () => {
      cvForm.hidden = false;
      if (cvThanksEl) cvThanksEl.hidden = true;
      cvForm.classList.remove('was-validated');
      if (cvOtherInput) cvOtherInput.classList.remove('is-invalid');
      syncOtherField(false);
      if (cvStatusEl) {
        cvStatusEl.textContent = '';
        cvStatusEl.classList.remove('is-error');
      }
      if (cvSendBtn) {
        cvSendBtn.disabled = false;
        cvSendBtn.textContent = 'Send Request';
      }
    };

    const openCvModal = () => {
      resetCvModalState();
      cvModalOpen = true;
      cvModal.hidden = false;
      requestCvBtn.setAttribute('aria-expanded', 'true');
      const nameInput = document.getElementById('cv-name');
      if (nameInput) nameInput.focus();
    };

    const closeCvModal = (restoreFocus) => {
      if (!cvModalOpen) return;
      cvModalOpen = false;
      cvModal.hidden = true;
      requestCvBtn.setAttribute('aria-expanded', 'false');
      if (restoreFocus && typeof requestCvBtn.focus === 'function') {
        requestCvBtn.focus();
      }
    };

    const isCvFormValid = () => {
      const nameVal = (cvForm.elements.name && cvForm.elements.name.value || '').trim();
      const emailVal = (cvForm.elements.email && cvForm.elements.email.value || '').trim();
      const reasonVal = (cvForm.elements.reason && cvForm.elements.reason.value || '').trim();
      const otherOk = reasonVal !== 'Other' || Boolean(cvOtherInput && cvOtherInput.value.trim());
      return Boolean(nameVal && emailVal && reasonVal && otherOk && cvForm.checkValidity());
    };

    requestCvBtn.addEventListener('click', openCvModal);
    if (cvBackdrop) cvBackdrop.addEventListener('click', () => closeCvModal(true));
    if (cvCloseBtn) cvCloseBtn.addEventListener('click', () => closeCvModal(true));
    if (cvCancelBtn) cvCancelBtn.addEventListener('click', () => closeCvModal(true));
    if (cvDoneBtn) cvDoneBtn.addEventListener('click', () => closeCvModal(true));
    if (cvReasonSelect) cvReasonSelect.addEventListener('change', () => syncOtherField(true));
    if (cvOtherInput) cvOtherInput.addEventListener('input', updateOtherCounter);

    document.addEventListener('keydown', (e) => {
      if (!cvModalOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeCvModal(true);
      } else if (e.key === 'Tab') {
        const focusables = Array.from(
          cvModal.querySelectorAll('button:not([disabled]):not([hidden]), input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled])')
        ).filter((el) => el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    const clearValidationIfValid = () => {
      if (cvOtherInput && cvOtherInput.value.trim()) {
        cvOtherInput.classList.remove('is-invalid');
      }
      if (cvForm.classList.contains('was-validated') && isCvFormValid()) {
        cvForm.classList.remove('was-validated');
        if (cvStatusEl) {
          cvStatusEl.textContent = '';
          cvStatusEl.classList.remove('is-error');
        }
      }
    };

    cvForm.addEventListener('input', clearValidationIfValid);
    cvForm.addEventListener('change', clearValidationIfValid);

    cvForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (cvStatusEl) {
        cvStatusEl.textContent = '';
        cvStatusEl.classList.remove('is-error');
      }

      const reasonVal = (cvForm.elements.reason && cvForm.elements.reason.value || '').trim();
      const otherMissing = reasonVal === 'Other' && !(cvOtherInput && cvOtherInput.value.trim());
      if (cvOtherInput) cvOtherInput.classList.toggle('is-invalid', otherMissing);

      if (!isCvFormValid()) {
        cvForm.classList.add('was-validated');
        if (cvStatusEl) {
          cvStatusEl.textContent = otherMissing
            ? 'Please describe your reason for requesting the CV.'
            : 'Please fill in your full name, a valid email address, and select a reason.';
          cvStatusEl.classList.add('is-error');
        }
        const firstInvalid = cvForm.querySelector(':invalid, .is-invalid');
        if (firstInvalid && typeof firstInvalid.focus === 'function') firstInvalid.focus();
        return;
      }

      cvSendBtn.disabled = true;
      cvSendBtn.textContent = 'Sending...';
      const params = new URLSearchParams(new FormData(cvForm));
      params.set('type', 'cv_request');
      if (reasonVal === 'Other' && cvOtherInput) {
        params.set('reason', `Other: ${cvOtherInput.value.trim()}`);
      }

      fetch(config.scriptUrl, { method: 'POST', body: params })
        .then((res) => res.json())
        .then((data) => {
          if (!data || data.success !== true) throw new Error('failed');
          cvForm.hidden = true;
          if (cvThanksEl) cvThanksEl.hidden = false;
          cvForm.reset();
          syncOtherField(false);
        })
        .catch(() => {
          if (cvStatusEl) {
            cvStatusEl.textContent = 'Could not send your request right now. Please try again in a moment or use the Contact section.';
            cvStatusEl.classList.add('is-error');
          }
        })
        .finally(() => {
          cvSendBtn.disabled = false;
          cvSendBtn.textContent = 'Send Request';
        });
    });
  }
});
