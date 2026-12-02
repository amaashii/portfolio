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
      cards.forEach((el, i)=>setTimeout(()=>el.classList.add('visible'), 40 + Math.min(i, 7) * 55));
      const chipGroups=pageEl.querySelectorAll('.pills, .hero-highlights');
      if(chipGroups.length){
        chipGroups.forEach((grp, gIdx)=>{
          grp.querySelectorAll('.chip-pop').forEach((el, cIdx)=>{
            setTimeout(()=>el.classList.add('visible'), 60 + gIdx * 55 + cIdx * 24);
          });
        });
      } else {
        chips.forEach((el, i)=>setTimeout(()=>el.classList.add('visible'), 60 + i * 24));
      }
      socials.forEach((el, i)=>setTimeout(()=>el.classList.add('visible'), 90 + i * 70));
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

      if(nextRoute === 'home'){
        startIntroTypewriter();
        runHomeCounters();
      }
      if(nextRoute === 'projects'){
        discoverProjectGalleries();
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
        }, 230);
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

  // 8. Projects Filter, Optional Multi-Photo Galleries (<slug>-1..-3.jpg), & Accessible Lightbox
  const projectsPage=document.getElementById('projects');
  const featuredCard=projectsPage ? projectsPage.querySelector('.featured-research') : null;
  const projectCards=projectsPage ? Array.from(projectsPage.querySelectorAll('#projects-grid .project-card')) : [];
  const allProjectEls=projectsPage ? Array.from(projectsPage.querySelectorAll('[data-project-slug]')) : [];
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

  // Store discovered galleries keyed by project slug: [{ src, alt, caption }]
  const projectGalleries=new Map();
  let galleriesDiscovered=false;

  function isImgUsable(img){
    return Boolean(img && !img.hidden && (!img.complete || img.naturalWidth > 0));
  }

  function getBasePhoto(card){
    const img=card.querySelector('.project-media-btn img');
    const title=card.dataset.projectTitle || 'Project';
    if(!img || !isImgUsable(img)) return null;
    return {
      src:img.getAttribute('src'),
      alt:img.getAttribute('alt') || (title + ' screenshot'),
      caption:title
    };
  }

  function probeExtraPhoto(url){
    if(window.location.protocol === 'file:'){
      return new Promise((resolve)=>{
        const testImg=new Image();
        testImg.onload=()=>resolve(true);
        testImg.onerror=()=>resolve(false);
        testImg.src=url;
      });
    }
    return fetch(url, { method:'HEAD', cache:'no-cache' })
      .then((res)=>{
        if(!res.ok) return false;
        const ct=(res.headers.get('content-type') || '').toLowerCase();
        return ct.startsWith('image/');
      })
      .catch(()=>false);
  }

  function renderProjectGalleryStrip(card, items){
    const strip=card.querySelector('.project-gallery-strip');
    if(!strip || items.length <= 1) return;
    strip.innerHTML='';
    items.forEach((item, idx)=>{
      const btn=document.createElement('button');
      btn.type='button';
      btn.className='gallery-thumb-btn';
      btn.setAttribute('aria-label', 'Open photo ' + (idx + 1) + ' of ' + items.length + ' for ' + item.caption);
      const thumb=document.createElement('img');
      thumb.src=item.src;
      thumb.alt='';
      thumb.loading='lazy';
      btn.appendChild(thumb);
      btn.addEventListener('click',()=>{
        openLightbox(items, idx, btn);
      });
      strip.appendChild(btn);
    });
    const badge=document.createElement('span');
    badge.className='gallery-count-badge';
    badge.textContent=items.length + ' photos';
    strip.appendChild(badge);
    strip.hidden=false;
  }

  function discoverProjectGalleries(){
    if(galleriesDiscovered) return;
    galleriesDiscovered=true;

    allProjectEls.forEach(async (card)=>{
      const slug=card.dataset.projectSlug;
      const title=card.dataset.projectTitle || 'Project';
      if(!slug) return;

      const items=[];
      const base=getBasePhoto(card);
      if(base) items.push(base);

      for(let n=1; n <= 3; n++){
        const extraUrl='images/projects/' + slug + '-' + n + '.jpg';
        const exists=await probeExtraPhoto(extraUrl);
        if(!exists) break;
        items.push({
          src:extraUrl,
          alt:title + ' screenshot ' + (n + 1),
          caption:title
        });
      }

      projectGalleries.set(slug, items);
      if(items.length > 1){
        renderProjectGalleryStrip(card, items);
      }
    });
  }

  // Category Filters (All / Web / Android)
  let activeFilter='all';
  filterBtns.forEach((btn)=>{
    btn.addEventListener('click',()=>{
      activeFilter=btn.getAttribute('data-filter') || 'all';
      filterBtns.forEach((b)=>{
        const isOn=b === btn;
        b.classList.toggle('active', isOn);
        b.setAttribute('aria-pressed', String(isOn));
      });

      if(featuredCard){
        const showFeatured=activeFilter === 'all';
        featuredCard.classList.toggle('is-filtered-out', !showFeatured);
        if(showFeatured) featuredCard.classList.add('visible');
      }

      let visibleIdx=0;
      projectCards.forEach((card)=>{
        const match=activeFilter === 'all' || card.dataset.category === activeFilter;
        card.classList.toggle('is-filtered-out', !match);
        card.classList.remove('filter-enter');
        if(match){
          card.classList.add('visible');
          if(!prefersReducedMotion){
            void card.offsetWidth;
            card.style.animationDelay=(Math.min(visibleIdx, 6) * 45) + 'ms';
            card.classList.add('filter-enter');
          }
          visibleIdx+=1;
        }
      });
    });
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

  // Click any project photo to open Lightbox
  allProjectEls.forEach((card)=>{
    const mediaBtn=card.querySelector('.project-media-btn');
    if(!mediaBtn) return;
    mediaBtn.addEventListener('click',()=>{
      const slug=card.dataset.projectSlug;
      const ownGallery=projectGalleries.get(slug);

      // If this project has extra photos (<slug>-1..-3.jpg), browse its own gallery
      if(ownGallery && ownGallery.length > 1){
        openLightbox(ownGallery, 0, mediaBtn);
        return;
      }

      // Otherwise browse across all currently visible projects with valid images
      const visibleItems=[];
      let startIdx=-1;
      allProjectEls.forEach((el)=>{
        if(el.classList.contains('is-filtered-out')) return;
        const photo=getBasePhoto(el);
        if(!photo) return;
        if(el === card) startIdx=visibleItems.length;
        visibleItems.push(photo);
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

  // Keyboard navigation + Tab focus trap inside Lightbox
  document.addEventListener('keydown',(e)=>{
    if(!lbOpen || !lightbox) return;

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
  showRoute(resolveRouteFromHash(), true);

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
