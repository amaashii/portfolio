// Multi-page portfolio scripts: theme toggle, loader, animations, back-to-top, projects filter & lightbox, contact form
document.addEventListener('DOMContentLoaded',()=>{
  const navWrap=document.querySelector('.nav-wrap');
  const hamburger=document.getElementById('hamburger');
  const navLinks=document.getElementById('nav-links');
  const navAnchors=document.querySelectorAll('.nav-links a');
  const activePage=document.querySelector('.page');

  const prefersReducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhoneOrCoarse=window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;

  // 1. Light / Dark Theme Toggle (persists in localStorage with try/catch, defaults to system setting)
  const themeToggle=document.getElementById('theme-toggle');
  const themeColorMeta=document.querySelector('meta[name="theme-color"]');
  const systemThemeMq=window.matchMedia('(prefers-color-scheme: light)');

  function readSavedTheme(){
    try {
      const v=localStorage.getItem('portfolio-theme');
      return (v === 'light' || v === 'dark') ? v : null;
    } catch (e) {
      return null;
    }
  }

  function applyTheme(theme, persist){
    const next=theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    if(themeColorMeta){
      themeColorMeta.setAttribute('content', next === 'light' ? '#eef4ff' : '#071029');
    }
    if(themeToggle){
      const isLight=next === 'light';
      themeToggle.setAttribute('aria-pressed', String(isLight));
      themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    }
    if(persist){
      try { localStorage.setItem('portfolio-theme', next); } catch (e) {}
    }
  }

  applyTheme(document.documentElement.getAttribute('data-theme') || (systemThemeMq.matches ? 'light' : 'dark'), false);

  if(themeToggle){
    themeToggle.addEventListener('click',()=>{
      const cur=document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      applyTheme(cur === 'light' ? 'dark' : 'light', true);
    });
  }

  const onSystemThemeChange=(e)=>{
    if(!readSavedTheme()){
      applyTheme(e.matches ? 'light' : 'dark', false);
    }
  };
  if(systemThemeMq.addEventListener) systemThemeMq.addEventListener('change', onSystemThemeChange);
  else if(systemThemeMq.addListener) systemThemeMq.addListener(onSystemThemeChange);

  // 2. Short (~1s) Initial Animated Loader (Home only, skipped with prefers-reduced-motion)
  const pageLoader=document.getElementById('page-loader');
  let loaderActive=Boolean(
    pageLoader &&
    !prefersReducedMotion &&
    !document.documentElement.classList.contains('skip-loader')
  );

  if(pageLoader && !loaderActive){
    pageLoader.hidden=true;
  }

  // 3. Mobile Navigation Drawer (closes on link tap, outside tap, Escape)
  function setMenuOpen(open){
    if(!hamburger || !navLinks) return;
    navLinks.classList.toggle('show', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.textContent=open ? '✕' : '☰';
  }

  if(hamburger && navLinks){
    hamburger.addEventListener('click',()=>setMenuOpen(!navLinks.classList.contains('show')));

    navAnchors.forEach((a)=>{
      a.addEventListener('click',()=>setMenuOpen(false));
    });

    document.addEventListener('click',(e)=>{
      if(navLinks.classList.contains('show') && navWrap && !navWrap.contains(e.target)){
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown',(e)=>{
      if(e.key === 'Escape' && navLinks.classList.contains('show')){
        setMenuOpen(false);
        hamburger.focus();
      }
    });

    const desktopNavMq=window.matchMedia('(min-width: 900px)');
    const onNavMq=(e)=>{ if(e.matches) setMenuOpen(false); };
    if(desktopNavMq.addEventListener) desktopNavMq.addEventListener('change', onNavMq);
    else if(desktopNavMq.addListener) desktopNavMq.addListener(onNavMq);
  }

  // 4. Page Entrance Stagger (80ms per item on page load)
  function animatePageItems(pageEl){
    if(!pageEl) return;
    pageEl.classList.add('is-active');
    const cards=pageEl.querySelectorAll('.stagger-card');
    const chips=pageEl.querySelectorAll('.chip-pop');
    const socials=pageEl.querySelectorAll('.social-btn');

    if(prefersReducedMotion){
      cards.forEach((el)=>el.classList.add('visible'));
      chips.forEach((el)=>el.classList.add('visible'));
      socials.forEach((el)=>el.classList.add('visible'));
      return;
    }

    requestAnimationFrame(()=>{
      cards.forEach((el, i)=>setTimeout(()=>el.classList.add('visible'), 40 + Math.min(i, 8) * 80));
      const chipGroups=pageEl.querySelectorAll('.pills, .hero-highlights');
      if(chipGroups.length){
        chipGroups.forEach((grp, gIdx)=>{
          grp.querySelectorAll('.chip-pop').forEach((el, cIdx)=>{
            setTimeout(()=>el.classList.add('visible'), 60 + gIdx * 80 + cIdx * 28);
          });
        });
      } else {
        chips.forEach((el, i)=>setTimeout(()=>el.classList.add('visible'), 60 + i * 28));
      }
      socials.forEach((el, i)=>setTimeout(()=>el.classList.add('visible'), 90 + i * 80));
    });
  }

  // 5. Home Page Animations (Hero name rise, role cycler, single-run typewriter, stats counters)
  const heroNameEl=document.getElementById('hero-name');
  if(heroNameEl){
    const rawText=heroNameEl.textContent.trim();
    heroNameEl.textContent='';
    let charIndex=0;
    rawText.split(' ').forEach((word)=>{
      const wordSpan=document.createElement('span');
      wordSpan.className='name-word';
      wordSpan.setAttribute('aria-hidden','true');
      for(const ch of word){
        const chSpan=document.createElement('span');
        chSpan.className='name-char';
        chSpan.style.setProperty('--char-i', String(charIndex));
        chSpan.textContent=ch;
        wordSpan.appendChild(chSpan);
        charIndex+=1;
      }
      heroNameEl.appendChild(wordSpan);
    });
  }

  const roleEl=document.getElementById('role-cycler');
  if(roleEl && !prefersReducedMotion){
    const roles=['Full-Stack Developer','MERN Stack Engineer','Android Developer','IT Undergraduate'];
    let roleIdx=0;
    setInterval(()=>{
      roleEl.classList.add('is-swapping');
      setTimeout(()=>{
        roleIdx=(roleIdx + 1) % roles.length;
        roleEl.textContent=roles[roleIdx];
        roleEl.classList.remove('is-swapping');
      }, 280);
    }, 3200);
  }

  const INTRO_SENTENCE='Building modern web and mobile experiences with clean code and creative thinking.';
  let typewriterStarted=false;
  let typewriterTimer=null;

  function startIntroTypewriter(){
    if(typewriterStarted) return;
    const typedEl=document.getElementById('typed-intro');
    const cursorEl=document.getElementById('type-cursor');
    if(!typedEl) return;

    typewriterStarted=true;
    if(typewriterTimer){
      clearTimeout(typewriterTimer);
      typewriterTimer=null;
    }

    if(prefersReducedMotion){
      typedEl.textContent=INTRO_SENTENCE;
      if(cursorEl) cursorEl.classList.add('done');
      return;
    }

    typedEl.textContent='';
    let idx=0;

    function step(){
      idx+=1;
      typedEl.textContent=INTRO_SENTENCE.slice(0, idx);
      if(idx < INTRO_SENTENCE.length){
        typewriterTimer=setTimeout(step, 40);
      } else {
        typewriterTimer=null;
        if(cursorEl){
          setTimeout(()=>cursorEl.classList.add('done'), 350);
        }
      }
    }

    typewriterTimer=setTimeout(step, 520);
  }

  let countersRan=false;
  function runHomeCounters(){
    if(countersRan) return;
    const counterEls=document.querySelectorAll('[data-counter]');
    if(!counterEls.length) return;
    countersRan=true;

    counterEls.forEach((el)=>{
      const target=parseInt(el.getAttribute('data-counter'), 10) || 0;
      const suffix=el.getAttribute('data-suffix') || '';
      if(prefersReducedMotion || target <= 1){
        el.textContent=target + suffix;
        return;
      }
      const duration=850;
      const start=performance.now();
      function tick(now){
        const progress=Math.min(1, (now - start) / duration);
        const eased=1 - Math.pow(1 - progress, 3);
        el.textContent=Math.round(eased * target) + suffix;
        if(progress < 1) requestAnimationFrame(tick);
        else el.textContent=target + suffix;
      }
      el.textContent='0' + suffix;
      requestAnimationFrame(tick);
    });
  }

  // Trigger page reveal & Home animations (after short loader on Home if active)
  if(loaderActive && pageLoader){
    setTimeout(()=>{
      loaderActive=false;
      pageLoader.classList.add('is-done');
      animatePageItems(activePage);
      startIntroTypewriter();
      runHomeCounters();
      setTimeout(()=>{ pageLoader.hidden=true; }, 360);
    }, 950);
  } else {
    animatePageItems(activePage);
    startIntroTypewriter();
    runHomeCounters();
  }

  // 6. Back-to-Top Button (appears after 400px of scrolling)
  const backToTop=document.getElementById('back-to-top');
  if(backToTop){
    const updateBackToTop=()=>{
      backToTop.classList.toggle('is-visible', window.scrollY > 400);
    };
    window.addEventListener('scroll', updateBackToTop, { passive: true });
    updateBackToTop();

    backToTop.addEventListener('click',()=>{
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  // 7. Projects Filter (All / Web / Android) & Accessible Lightbox
  const projectsGrid=document.getElementById('projects-grid');
  const featuredCard=document.querySelector('.featured-research');
  const projectCards=projectsGrid ? Array.from(projectsGrid.querySelectorAll('.project-card')) : [];
  const allProjectEls=Array.from(document.querySelectorAll('[data-project-slug]'));
  const filterBtns=document.querySelectorAll('.filter-btn');

  // Ensure any image that failed before JS initialized shows its clean gradient initials placeholder
  allProjectEls.forEach((card)=>{
    const img=card.querySelector('.project-media-btn img');
    const ph=card.querySelector('.media-placeholder');
    if(img && ph && img.complete && img.naturalWidth === 0){
      img.hidden=true;
      ph.classList.add('visible');
    }
  });

  filterBtns.forEach((btn)=>{
    btn.addEventListener('click',()=>{
      const filter=btn.getAttribute('data-filter') || 'all';
      filterBtns.forEach((b)=>{
        const isOn=b === btn;
        b.classList.toggle('active', isOn);
        b.setAttribute('aria-pressed', String(isOn));
      });

      if(featuredCard){
        const showFeat=filter === 'all';
        featuredCard.classList.toggle('is-filtered-out', !showFeat);
        if(showFeat) featuredCard.classList.add('visible');
      }

      let idx=0;
      projectCards.forEach((card)=>{
        const match=filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-filtered-out', !match);
        card.classList.remove('filter-enter');
        if(match){
          card.classList.add('visible');
          if(!prefersReducedMotion){
            void card.offsetWidth;
            card.style.animationDelay=(Math.min(idx, 6) * 50) + 'ms';
            card.classList.add('filter-enter');
          }
          idx+=1;
        }
      });
    });
  });

  // Lightbox Controller (never sets overflow:hidden on body)
  const lightbox=document.getElementById('lightbox');
  const lbBackdrop=document.getElementById('lb-backdrop');
  const lbClose=document.getElementById('lb-close');
  const lbPrev=document.getElementById('lb-prev');
  const lbNext=document.getElementById('lb-next');
  const lbStage=document.getElementById('lb-stage');
  const lbImg=document.getElementById('lb-img');
  const lbCaption=document.getElementById('lb-caption');
  const lbCounter=document.getElementById('lb-counter');
  const lbThumbs=document.getElementById('lb-thumbs');

  let lbOpen=false;
  let lbItems=[];
  let lbIndex=0;
  let lbOpener=null;

  function renderLightbox(){
    if(!lbItems.length || !lbImg) return;
    const item=lbItems[lbIndex];
    lbImg.src=item.src;
    lbImg.alt=item.alt || item.caption || 'Project screenshot';
    if(lbCaption) lbCaption.textContent=item.caption || '';
    if(lbCounter) lbCounter.textContent=(lbIndex + 1) + ' / ' + lbItems.length;

    const multi=lbItems.length > 1;
    if(lbPrev) lbPrev.hidden=!multi;
    if(lbNext) lbNext.hidden=!multi;

    if(lbThumbs){
      if(multi){
        lbThumbs.innerHTML='';
        lbItems.forEach((it, idx)=>{
          const tBtn=document.createElement('button');
          tBtn.type='button';
          tBtn.className='lb-thumb-btn' + (idx === lbIndex ? ' active' : '');
          tBtn.setAttribute('aria-label', 'View image ' + (idx + 1) + ': ' + (it.caption || ''));
          tBtn.setAttribute('aria-current', idx === lbIndex ? 'true' : 'false');
          const tImg=document.createElement('img');
          tImg.src=it.src;
          tImg.alt='';
          tBtn.appendChild(tImg);
          tBtn.addEventListener('click',()=>{
            lbIndex=idx;
            renderLightbox();
          });
          lbThumbs.appendChild(tBtn);
        });
        lbThumbs.hidden=false;
      } else {
        lbThumbs.hidden=true;
        lbThumbs.innerHTML='';
      }
    }
  }

  function openLightbox(items, startIdx, openerEl){
    if(!lightbox || !items || !items.length) return;
    lbItems=items;
    lbIndex=Math.max(0, Math.min(startIdx, items.length - 1));
    lbOpener=openerEl || document.activeElement;
    lbOpen=true;
    lightbox.hidden=false;
    renderLightbox();
    if(lbClose) lbClose.focus();
  }

  function closeLightbox(restoreFocus){
    if(!lightbox || !lbOpen) return;
    lbOpen=false;
    lightbox.hidden=true;
    if(restoreFocus && lbOpener && typeof lbOpener.focus === 'function'){
      lbOpener.focus();
    }
    lbOpener=null;
  }

  function stepLightbox(delta){
    if(!lbOpen || lbItems.length <= 1) return;
    lbIndex=(lbIndex + delta + lbItems.length) % lbItems.length;
    renderLightbox();
  }

  if(allProjectEls.length && lightbox){
    allProjectEls.forEach((card)=>{
      const mediaBtn=card.querySelector('.project-media-btn');
      if(!mediaBtn) return;
      mediaBtn.addEventListener('click',()=>{
        const clickedImg=mediaBtn.querySelector('img');
        if(!clickedImg || clickedImg.hidden || (clickedImg.complete && clickedImg.naturalWidth === 0)) return;

        const visibleItems=[];
        let startIdx=-1;
        allProjectEls.forEach((el)=>{
          if(el.classList.contains('is-filtered-out')) return;
          const img=el.querySelector('.project-media-btn img');
          if(!img || img.hidden || (img.complete && img.naturalWidth === 0)) return;
          const title=el.dataset.projectTitle || 'Project';
          if(el === card) startIdx=visibleItems.length;
          visibleItems.push({
            src:img.getAttribute('src'),
            alt:img.getAttribute('alt') || (title + ' screenshot'),
            caption:title
          });
        });

        if(startIdx >= 0 && visibleItems.length){
          openLightbox(visibleItems, startIdx, mediaBtn);
        }
      });
    });

    if(lbPrev) lbPrev.addEventListener('click',()=>stepLightbox(-1));
    if(lbNext) lbNext.addEventListener('click',()=>stepLightbox(1));
    if(lbClose) lbClose.addEventListener('click',()=>closeLightbox(true));
    if(lbBackdrop) lbBackdrop.addEventListener('click',()=>closeLightbox(true));

    document.addEventListener('keydown',(e)=>{
      if(!lbOpen) return;
      if(e.key === 'Escape'){
        e.preventDefault();
        closeLightbox(true);
        return;
      }
      if(e.key === 'ArrowLeft'){
        e.preventDefault();
        stepLightbox(-1);
        return;
      }
      if(e.key === 'ArrowRight'){
        e.preventDefault();
        stepLightbox(1);
        return;
      }
      if(e.key === 'Tab'){
        const focusables=Array.from(lightbox.querySelectorAll('button:not([hidden]):not(:disabled)')).filter((el)=>el.offsetParent !== null);
        if(!focusables.length) return;
        const first=focusables[0];
        const last=focusables[focusables.length - 1];
        if(e.shiftKey){
          if(document.activeElement === first || !lightbox.contains(document.activeElement)){
            e.preventDefault();
            last.focus();
          }
        } else {
          if(document.activeElement === last || !lightbox.contains(document.activeElement)){
            e.preventDefault();
            first.focus();
          }
        }
      }
    });

    if(lbStage){
      let lbTouchX=0;
      let lbTouchY=0;
      lbStage.addEventListener('touchstart',(e)=>{
        if(!e.touches.length) return;
        lbTouchX=e.touches[0].clientX;
        lbTouchY=e.touches[0].clientY;
      },{passive:true});

      lbStage.addEventListener('touchend',(e)=>{
        if(!e.changedTouches.length) return;
        const dx=e.changedTouches[0].clientX - lbTouchX;
        const dy=e.changedTouches[0].clientY - lbTouchY;
        if(Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)){
          stepLightbox(dx < 0 ? 1 : -1);
        }
      },{passive:true});
    }
  }

  // 8. Contact Form (Google Apps Script Web App)
  (function () {
    var config = window.SITE_CONFIG || {};
    var form = document.getElementById('contact-form');
    if (!form) return;
    var btn = document.getElementById('send-btn');
    var status = document.getElementById('form-status');
    var thanks = document.getElementById('thanks');
    var again = document.getElementById('again');

    function isValidForm() {
      var nameVal = (form.elements.name && form.elements.name.value || '').trim();
      var emailVal = (form.elements.email && form.elements.email.value || '').trim();
      var msgVal = (form.elements.message && form.elements.message.value || '').trim();
      return Boolean(nameVal && emailVal && msgVal && form.checkValidity());
    }

    form.addEventListener('input', function () {
      if (form.classList.contains('was-validated') && isValidForm()) {
        form.classList.remove('was-validated');
        status.textContent = '';
        status.classList.remove('is-error');
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.textContent = '';
      status.classList.remove('is-error');
      if (!isValidForm()) {
        form.classList.add('was-validated');
        status.textContent = 'Please fill in all fields with a valid email.';
        status.classList.add('is-error');
        return;
      }
      form.classList.remove('was-validated');
      btn.disabled = true;
      btn.classList.add('is-sending');
      btn.textContent = 'Sending...';
      fetch(config.scriptUrl, { method: 'POST', body: new URLSearchParams(new FormData(form)) })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (!data || data.success !== true) throw new Error('failed');
          form.hidden = true;
          thanks.hidden = false;
          form.reset();
        })
        .catch(function () {
          status.textContent = 'Something went wrong. Please try again or email me at amandashiromani40@gmail.com';
          status.classList.add('is-error');
        })
        .finally(function () {
          btn.disabled = false;
          btn.classList.remove('is-sending');
          btn.textContent = 'Send message';
        });
    });

    again.addEventListener('click', function () {
      thanks.hidden = true;
      form.hidden = false;
      form.classList.remove('was-validated');
      status.textContent = '';
      status.classList.remove('is-error');
    });
  })();

  // 9. Lightweight Particle Background (static subtle frame on phones & reduced motion)
  const canvas=document.getElementById('bg-canvas');
  if(canvas){
    const ctx=canvas.getContext('2d');
    let w, h, particles=[];
    let rafId=null;

    function buildParticles(){
      w=canvas.width=window.innerWidth;
      h=canvas.height=window.innerHeight;
      particles=[];
      const compact=window.innerWidth < 768 || isPhoneOrCoarse;
      const count=compact
        ? Math.min(12, Math.max(8, Math.floor(w*h/90000)))
        : Math.max(22, Math.floor(w*h/100000));
      for(let i=0;i<count;i++){
        particles.push({
          x:Math.random()*w,
          y:Math.random()*h,
          r:Math.random()*1.4+0.6,
          vx:(Math.random()-0.5)*0.28,
          vy:(Math.random()-0.5)*0.28
        });
      }
    }

    function drawFrame(){
      ctx.clearRect(0,0,w,h);
      for(const p of particles){
        ctx.beginPath();
        ctx.fillStyle='rgba(0,230,255,0.045)';
        ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fill();
      }
    }

    function loop(){
      for(const p of particles){
        p.x+=p.vx; p.y+=p.vy;
        if(p.x<0)p.x=w; if(p.x>w)p.x=0;
        if(p.y<0)p.y=h; if(p.y>h)p.y=0;
      }
      drawFrame();
      rafId=requestAnimationFrame(loop);
    }

    function initCanvas(){
      if(rafId){ cancelAnimationFrame(rafId); rafId=null; }
      buildParticles();
      const shouldStatic=prefersReducedMotion || window.innerWidth < 768 || isPhoneOrCoarse;
      if(shouldStatic) drawFrame();
      else loop();
    }

    initCanvas();
    window.addEventListener('resize', initCanvas);
  }
});
