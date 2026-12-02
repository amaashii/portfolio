// Page-to-page portfolio router, project filters, multi-photo galleries, lightbox, animations, and contact form
document.addEventListener('DOMContentLoaded',()=>{
  const ROUTES=['home','about','experience','education','projects','skills','certifications','contact'];
  const ROUTE_LABELS={
    home:'Home',
    about:'About',
    experience:'Experience',
    education:'Education',
    projects:'Projects',
    skills:'Skills',
    certifications:'Certifications',
    contact:'Contact'
  };
  const navWrap=document.querySelector('.nav-wrap');
  const hamburger=document.getElementById('hamburger');
  const navLinks=document.getElementById('nav-links');
  const navAnchors=document.querySelectorAll('.nav-links a');
  const footerPrev=document.getElementById('footer-prev');
  const footerNext=document.getElementById('footer-next');
  const pages=Array.from(document.querySelectorAll('.page[data-page]'));

  const prefersReducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhoneOrCoarse=window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;

  // 0. Light / Dark Theme Toggle (persists in localStorage with try/catch, defaults to system setting)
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

  // 0b. Short (~1s) Initial Animated Loader (skipped with prefers-reduced-motion or non-home deep link)
  const pageLoader=document.getElementById('page-loader');
  let loaderActive=Boolean(
    pageLoader &&
    !prefersReducedMotion &&
    !document.documentElement.classList.contains('skip-loader')
  );

  if(pageLoader && !loaderActive){
    pageLoader.hidden=true;
  }

  // 1. Hero Name Letter-by-Letter Rise Setup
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

  // 2. Role Line Fade Cycler (independent of typewriter)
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

  // 3. Single-run Guarded Typewriter (types once, never loops or deletes)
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

    // Start after the hero name letters rise in
    typewriterTimer=setTimeout(step, 520);
  }

  // 4. Stats Counter Animation (counts up once when Home appears)
  let countersRan=false;
  function runHomeCounters(){
    if(countersRan) return;
    const counterEls=document.querySelectorAll('#home [data-counter]');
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

  // 5. Stagger Helper for Page Items
  function animatePageItems(pageEl){
    if(!pageEl) return;
    const cards=pageEl.querySelectorAll('.stagger-card');
    const chips=pageEl.querySelectorAll('.chip-pop');
    const socials=pageEl.querySelectorAll('.social-btn');

    if(prefersReducedMotion){
      cards.forEach((el)=>el.classList.add('visible'));
      chips.forEach((el)=>el.classList.add('visible'));
      socials.forEach((el)=>el.classList.add('visible'));
      return;
    }

    cards.forEach((el)=>el.classList.remove('visible'));
    chips.forEach((el)=>el.classList.remove('visible'));
    socials.forEach((el)=>el.classList.remove('visible'));

    requestAnimationFrame(()=>{
      cards.forEach((el, i)=>setTimeout(()=>el.classList.add('visible'), 40 + Math.min(i, 7) * 80));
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

  // 6. Mobile Navigation Drawer
  function setMenuOpen(open){
    if(!hamburger || !navLinks) return;
    navLinks.classList.toggle('show', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.textContent=open ? '✕' : '☰';
  }

  if(hamburger && navLinks){
    hamburger.addEventListener('click',()=>setMenuOpen(!navLinks.classList.contains('show')));

    document.addEventListener('click',(e)=>{
      if(navLinks.classList.contains('show') && navWrap && !navWrap.contains(e.target)){
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown',(e)=>{
      if(e.key==='Escape' && navLinks.classList.contains('show')){
        setMenuOpen(false);
        hamburger.focus();
      }
    });

    const desktopNavMq=window.matchMedia('(min-width: 900px)');
    const onNavMq=(e)=>{ if(e.matches) setMenuOpen(false); };
    if(desktopNavMq.addEventListener) desktopNavMq.addEventListener('change', onNavMq);
    else desktopNavMq.addListener(onNavMq);
  }

  // 7. Page-to-Page Hash Router
  let currentRoute=null;
  let leaveTimer=null;

  function resolveRouteFromHash(){
    const raw=(window.location.hash || '').replace(/^#/, '').toLowerCase().trim();
    return ROUTES.includes(raw) ? raw : 'home';
  }

  function updateActiveNav(route){
    navAnchors.forEach((a)=>{
      const match=a.getAttribute('href') === '#' + route;
      a.classList.toggle('active', match);
      if(match) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
  }

  function updateFooterPager(route){
    const idx=ROUTES.indexOf(route);
    if(footerPrev){
      if(idx > 0){
        const prevRoute=ROUTES[idx - 1];
        const prevLabel=ROUTE_LABELS[prevRoute];
        footerPrev.hidden=false;
        footerPrev.setAttribute('href','#' + prevRoute);
        footerPrev.setAttribute('aria-label','Previous page: ' + prevLabel);
        const span=footerPrev.querySelector('.footer-nav-label');
        if(span) span.textContent=prevLabel;
      } else {
        footerPrev.hidden=true;
      }
    }
    if(footerNext){
      if(idx >= 0 && idx < ROUTES.length - 1){
        const nextRoute=ROUTES[idx + 1];
        const nextLabel=ROUTE_LABELS[nextRoute];
        footerNext.hidden=false;
        footerNext.setAttribute('href','#' + nextRoute);
        footerNext.setAttribute('aria-label','Next page: ' + nextLabel);
        const span=footerNext.querySelector('.footer-nav-label');
        if(span) span.textContent=nextLabel;
      } else {
        footerNext.hidden=true;
      }
    }
  }

  function showRoute(nextRoute, isInitial){
    const nextPage=pages.find((p)=>p.dataset.page === nextRoute);
    if(!nextPage) return;

    setMenuOpen(false);
    if(lbOpen) closeLightbox(false);
    updateActiveNav(nextRoute);
    updateFooterPager(nextRoute);

    if(nextPage.dataset.title){
      document.title=nextPage.dataset.title;
    }

    if(nextRoute === currentRoute && !isInitial) return;

    const prevRoute=currentRoute;
    const prevPage=prevRoute ? pages.find((p)=>p.dataset.page === prevRoute) : null;
    const prevIdx=prevRoute ? ROUTES.indexOf(prevRoute) : -1;
    const nextIdx=ROUTES.indexOf(nextRoute);
    const goingBack=prevIdx > nextIdx;

    if(leaveTimer){
      clearTimeout(leaveTimer);
      leaveTimer=null;
    }

    // Hide any stray non-current pages immediately
    pages.forEach((p)=>{
      if(p !== nextPage && p !== prevPage){
        p.hidden=true;
        p.classList.remove('is-active','is-entering-next','is-entering-prev','is-leaving-next','is-leaving-prev');
      }
    });

    currentRoute=nextRoute;

    function activateNewPage(){
      nextPage.hidden=false;
      nextPage.scrollTop=0;
      window.scrollTo(0, 0);
      nextPage.classList.remove('is-leaving-next','is-leaving-prev','is-entering-next','is-entering-prev');
      nextPage.classList.add('is-active');

      if(!isInitial && !prefersReducedMotion){
        void nextPage.offsetWidth;
        nextPage.classList.add(goingBack ? 'is-entering-prev' : 'is-entering-next');
      }

      animatePageItems(nextPage);

      if(nextRoute === 'home' && !loaderActive){
        startIntroTypewriter();
        runHomeCounters();
      }
      if(nextRoute === 'projects'){
        activeSlide=0;
        renderCarousel(false);
      }

      if(!isInitial){
        const heading=nextPage.querySelector('.page-heading');
        if(heading){
          setTimeout(()=>heading.focus({preventScroll:true}), 60);
        }
      }
    }

    if(prevPage && prevPage !== nextPage){
      if(prefersReducedMotion){
        prevPage.hidden=true;
        prevPage.classList.remove('is-active');
        activateNewPage();
      } else {
        prevPage.classList.remove('is-entering-next','is-entering-prev');
        prevPage.classList.add(goingBack ? 'is-leaving-prev' : 'is-leaving-next');
        leaveTimer=setTimeout(()=>{
          prevPage.hidden=true;
          prevPage.classList.remove('is-active','is-leaving-next','is-leaving-prev');
          leaveTimer=null;
          activateNewPage();
        }, 250);
      }
    } else {
      activateNewPage();
    }
  }

  window.addEventListener('hashchange',()=>showRoute(resolveRouteFromHash(), false));

  // Ensure clicking same-route nav link closes mobile drawer cleanly
  navAnchors.forEach((a)=>{
    a.addEventListener('click',()=>setMenuOpen(false));
  });

  // 8. Paged Projects Carousel (Featured Slide 1 + 2x2 desktop / 3x2 wide / 1 phone) & Accessible Lightbox
  const pool=document.getElementById('projects-pool');
  const viewport=document.getElementById('carousel-viewport');
  const dotsWrap=document.getElementById('carousel-dots');
  const prevBtn=document.getElementById('carousel-prev');
  const nextBtn=document.getElementById('carousel-next');
  const filterBtns=document.querySelectorAll('.filter-btn');

  let activeFilter='all';
  let activeSlide=0;
  let slideCount=1;

  function getCardsPerPage(){
    if(window.innerWidth >= 1600) return 6; // 3 cols x 2 rows on very wide screens
    if(window.innerWidth >= 768) return 4;  // 2 cols x 2 rows on laptop/desktop & tablet
    if(window.innerWidth >= 600) return 2;
    return 1;                               // 1 per view on phones
  }

  let lastPerPage=getCardsPerPage();

  function getFilteredPoolCards(){
    if(!pool) return [];
    const list=[];
    if(activeFilter === 'all'){
      const researchNode=pool.querySelector('.research-slide-item');
      if(researchNode) list.push(researchNode);
    }
    Array.from(pool.querySelectorAll('.project-card')).forEach((card)=>{
      if(activeFilter === 'all' || card.dataset.category === activeFilter){
        list.push(card);
      }
    });
    return list;
  }

  function buildSlides(){
    if(!pool) return [];
    const slides=[];
    const perPage=getCardsPerPage();

    if(activeFilter === 'all'){
      const researchNode=pool.querySelector('.research-slide-item');
      if(researchNode){
        slides.push({type:'research', nodes:[researchNode]});
      }
    }

    const cards=Array.from(pool.querySelectorAll('.project-card')).filter((card)=>{
      return activeFilter === 'all' || card.dataset.category === activeFilter;
    });

    for(let i=0; i < cards.length; i += perPage){
      slides.push({type:'grid', nodes:cards.slice(i, i + perPage)});
    }
    return slides;
  }

  function renderCarousel(animateDirection){
    if(!viewport || !dotsWrap) return;
    const slides=buildSlides();
    slideCount=Math.max(1, slides.length);
    if(activeSlide >= slideCount) activeSlide=0;
    if(activeSlide < 0) activeSlide=slideCount - 1;

    viewport.innerHTML='';
    const current=slides[activeSlide];
    if(current){
      const slideEl=document.createElement('div');
      slideEl.className='carousel-slide';
      if(animateDirection === 'next' && !prefersReducedMotion) slideEl.classList.add('slide-from-right');
      if(animateDirection === 'prev' && !prefersReducedMotion) slideEl.classList.add('slide-from-left');

      if(current.type === 'research'){
        slideEl.appendChild(current.nodes[0].cloneNode(true));
      } else {
        const gridEl=document.createElement('div');
        gridEl.className='carousel-grid';
        current.nodes.forEach((node)=>{
          gridEl.appendChild(node.cloneNode(true));
        });
        slideEl.appendChild(gridEl);
      }
      viewport.appendChild(slideEl);
    }

    // Update dots
    dotsWrap.innerHTML='';
    for(let i=0; i < slideCount; i++){
      const dot=document.createElement('button');
      dot.type='button';
      dot.className='carousel-dot' + (i === activeSlide ? ' active' : '');
      dot.setAttribute('role','tab');
      dot.setAttribute('aria-selected', String(i === activeSlide));
      dot.setAttribute('aria-label', 'Slide ' + (i + 1) + ' of ' + slideCount);
      dot.addEventListener('click',()=>{
        if(i === activeSlide) return;
        const dir=i > activeSlide ? 'next' : 'prev';
        activeSlide=i;
        renderCarousel(dir);
      });
      dotsWrap.appendChild(dot);
    }

    if(prevBtn) prevBtn.disabled=slideCount <= 1;
    if(nextBtn) nextBtn.disabled=slideCount <= 1;
  }

  function stepCarousel(dir){
    if(slideCount <= 1) return;
    if(dir === 'next') activeSlide=(activeSlide + 1) % slideCount;
    else activeSlide=(activeSlide - 1 + slideCount) % slideCount;
    renderCarousel(dir);
  }

  if(prevBtn) prevBtn.addEventListener('click',()=>stepCarousel('prev'));
  if(nextBtn) nextBtn.addEventListener('click',()=>stepCarousel('next'));

  filterBtns.forEach((btn)=>{
    btn.addEventListener('click',()=>{
      activeFilter=btn.getAttribute('data-filter') || 'all';
      activeSlide=0;
      filterBtns.forEach((b)=>{
        const isOn=b === btn;
        b.classList.toggle('active', isOn);
        b.setAttribute('aria-pressed', String(isOn));
      });
      renderCarousel('next');
    });
  });

  // Touch swipe on Projects carousel
  if(viewport){
    let touchStartX=0;
    let touchStartY=0;
    viewport.addEventListener('touchstart',(e)=>{
      if(!e.touches.length) return;
      touchStartX=e.touches[0].clientX;
      touchStartY=e.touches[0].clientY;
    },{passive:true});

    viewport.addEventListener('touchend',(e)=>{
      if(!e.changedTouches.length) return;
      const dx=e.changedTouches[0].clientX - touchStartX;
      const dy=e.changedTouches[0].clientY - touchStartY;
      if(Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)){
        stepCarousel(dx < 0 ? 'next' : 'prev');
      }
    },{passive:true});
  }

  window.addEventListener('resize',()=>{
    const perPage=getCardsPerPage();
    if(perPage !== lastPerPage){
      lastPerPage=perPage;
      activeSlide=0;
      if(currentRoute === 'projects') renderCarousel(false);
    }
  });

  // Accessible Lightbox Controller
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
    document.body.classList.add('lightbox-open');
    renderLightbox();
    if(lbClose) lbClose.focus();
  }

  function closeLightbox(restoreFocus){
    if(!lightbox || !lbOpen) return;
    lbOpen=false;
    lightbox.hidden=true;
    document.body.classList.remove('lightbox-open');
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

  // Click any project thumbnail inside the carousel viewport to open full-size Lightbox
  if(viewport){
    viewport.addEventListener('click',(e)=>{
      const mediaBtn=e.target.closest('.project-media-btn');
      if(!mediaBtn) return;
      const clickedImg=mediaBtn.querySelector('img');
      if(!clickedImg || clickedImg.hidden || (clickedImg.complete && clickedImg.naturalWidth === 0)) return;
      const clickedCard=mediaBtn.closest('[data-project-slug]');
      if(!clickedCard) return;
      const clickedSlug=clickedCard.dataset.projectSlug;

      const filtered=getFilteredPoolCards();
      const items=[];
      let startIdx=0;
      filtered.forEach((node)=>{
        const img=node.querySelector('.project-media-btn img');
        if(!img) return;
        const title=node.dataset.projectTitle || 'Project';
        if(node.dataset.projectSlug === clickedSlug) startIdx=items.length;
        items.push({
          src:img.getAttribute('src'),
          alt:img.getAttribute('alt') || (title + ' screenshot'),
          caption:title
        });
      });

      if(items.length){
        openLightbox(items, startIdx, mediaBtn);
      }
    });
  }

  if(lbPrev) lbPrev.addEventListener('click',()=>stepLightbox(-1));
  if(lbNext) lbNext.addEventListener('click',()=>stepLightbox(1));
  if(lbClose) lbClose.addEventListener('click',()=>closeLightbox(true));
  if(lbBackdrop) lbBackdrop.addEventListener('click',()=>closeLightbox(true));

  // Keyboard navigation: Lightbox (when open) OR Projects carousel arrows
  document.addEventListener('keydown',(e)=>{
    if(lbOpen && lightbox){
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
        const focusables=Array.from(lightbox.querySelectorAll('button:not([hidden]):not(:disabled)')).filter((el)=>{
          return el.offsetParent !== null;
        });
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
      return;
    }

    if(currentRoute !== 'projects') return;
    const tag=(document.activeElement && document.activeElement.tagName) || '';
    if(tag === 'INPUT' || tag === 'TEXTAREA') return;
    if(e.key === 'ArrowRight'){ e.preventDefault(); stepCarousel('next'); }
    if(e.key === 'ArrowLeft'){ e.preventDefault(); stepCarousel('prev'); }
  });

  // Phone touch swipe inside Lightbox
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

  // Initial route activation
  renderCarousel(false);
  showRoute(resolveRouteFromHash(), true);

  // Dismiss short (~1s) loader and trigger Home hero reveal
  if(loaderActive && pageLoader){
    setTimeout(()=>{
      loaderActive=false;
      pageLoader.classList.add('is-done');
      if(currentRoute === 'home'){
        startIntroTypewriter();
        runHomeCounters();
      }
      setTimeout(()=>{ pageLoader.hidden=true; }, 360);
    }, 950);
  }

  // 9. Contact form (Google Apps Script Web App)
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

  // 10. Lightweight particle background (static subtle frame on phones & reduced motion)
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
