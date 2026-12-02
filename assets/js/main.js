// Main interactions for portfolio
document.addEventListener('DOMContentLoaded',()=>{
  const navWrap=document.querySelector('.nav-wrap');
  const hamburger=document.getElementById('hamburger');
  const navLinks=document.getElementById('nav-links');
  const navAnchors=document.querySelectorAll('.nav-links a');
  const navSections=document.querySelectorAll('main section[data-section]');
  const progressBar=document.getElementById('scroll-progress');
  const topBtn=document.getElementById('back-to-top');

  const prefersReducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhoneOrCoarse=window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;

  // 1. Single-run Typewriter for Home intro (never loops, deletes, or duplicates)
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
    let index=0;

    function step(){
      index+=1;
      typedEl.textContent=INTRO_SENTENCE.slice(0, index);
      if(index < INTRO_SENTENCE.length){
        typewriterTimer=setTimeout(step, 40);
      } else {
        typewriterTimer=null;
        if(cursorEl){
          setTimeout(()=>cursorEl.classList.add('done'), 350);
        }
      }
    }

    typewriterTimer=setTimeout(step, 450);
  }
  startIntroTypewriter();

  // 2. Mobile Navigation Drawer
  function setMenuOpen(open){
    if(!hamburger || !navLinks) return;
    navLinks.classList.toggle('show', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.textContent=open ? '✕' : '☰';
  }

  if(hamburger && navLinks){
    hamburger.addEventListener('click',()=>{
      setMenuOpen(!navLinks.classList.contains('show'));
    });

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
    const handleNavMq=(e)=>{ if(e.matches) setMenuOpen(false); };
    if(desktopNavMq.addEventListener) desktopNavMq.addEventListener('change', handleNavMq);
    else desktopNavMq.addListener(handleNavMq);
  }

  // Smooth scroll for internal links + close mobile menu
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click',e=>{
      const href=a.getAttribute('href');
      if(href && href.length>1 && href.startsWith('#')){
        const target=document.querySelector(href);
        if(target){
          e.preventDefault();
          target.scrollIntoView({behavior: prefersReducedMotion ? 'auto' : 'smooth', block:'start'});
          if(history.replaceState){
            history.replaceState(null, '', href);
          }
          setMenuOpen(false);
        }
      }
    });
  });

  // 3. Scroll progress bar, sticky header blur, and back-to-top visibility
  let scrollTicking=false;
  function updateOnScroll(){
    const y=window.scrollY || window.pageYOffset || 0;
    if(navWrap) navWrap.classList.toggle('scrolled', y > 12);
    if(topBtn) topBtn.classList.toggle('show', y > 400);
    if(progressBar){
      const docHeight=document.documentElement.scrollHeight - window.innerHeight;
      const pct=docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;
      progressBar.style.width=pct.toFixed(2) + '%';
    }
    scrollTicking=false;
  }

  updateOnScroll();
  window.addEventListener('scroll',()=>{
    if(!scrollTicking){
      scrollTicking=true;
      requestAnimationFrame(updateOnScroll);
    }
  },{passive:true});

  if(topBtn){
    topBtn.addEventListener('click',()=>{
      window.scrollTo({top:0, behavior: prefersReducedMotion ? 'auto' : 'smooth'});
    });
  }

  // 4. Active Nav Highlighting + non-jumping URL hash update
  let currentActiveId='';
  function setActiveNav(id, updateHash){
    if(!id || id===currentActiveId) return;
    const link=document.querySelector('.nav-links a[href="#'+id+'"]');
    if(!link) return;
    currentActiveId=id;
    navAnchors.forEach(a=>{
      a.classList.remove('active');
      a.removeAttribute('aria-current');
    });
    link.classList.add('active');
    link.setAttribute('aria-current','location');

    if(updateHash && history.replaceState){
      const nextHash='#'+id;
      if(window.location.hash !== nextHash){
        history.replaceState(null, '', nextHash);
      }
    }
  }

  setActiveNav('home', false);

  let userHasScrolled=false;
  window.addEventListener('scroll',()=>{ userHasScrolled=true; },{once:true, passive:true});

  const sectionObserver=new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        setActiveNav(entry.target.id, userHasScrolled);
      }
    });
  },{rootMargin:'-28% 0px -55% 0px', threshold:0});
  navSections.forEach(s=>sectionObserver.observe(s));

  // 5. Stats Counter Animation (counts up once when visible)
  const statsStrip=document.querySelector('.stats-strip');
  if(statsStrip){
    const counterEls=statsStrip.querySelectorAll('[data-counter]');
    function runCounters(){
      counterEls.forEach(el=>{
        const target=parseInt(el.getAttribute('data-counter'), 10) || 0;
        const suffix=el.getAttribute('data-suffix') || '';
        if(prefersReducedMotion || target <= 1){
          el.textContent=target + suffix;
          return;
        }
        const duration=900;
        const start=performance.now();
        function tick(now){
          const progress=Math.min(1, (now - start) / duration);
          const eased=1 - Math.pow(1 - progress, 3);
          const value=Math.round(eased * target);
          el.textContent=value + suffix;
          if(progress < 1) requestAnimationFrame(tick);
          else el.textContent=target + suffix;
        }
        el.textContent='0' + suffix;
        requestAnimationFrame(tick);
      });
    }

    if(prefersReducedMotion){
      runCounters();
    } else {
      const counterObserver=new IntersectionObserver((entries)=>{
        entries.forEach(entry=>{
          if(entry.isIntersecting){
            runCounters();
            counterObserver.unobserve(entry.target);
          }
        });
      },{threshold:0.25});
      counterObserver.observe(statsStrip);
    }
  }

  // 6. Project Filter Buttons (All / Web / Android)
  const filterBtns=document.querySelectorAll('.filter-btn');
  const projectCards=document.querySelectorAll('#projects-grid .project-card');
  if(filterBtns.length && projectCards.length){
    filterBtns.forEach(btn=>{
      btn.addEventListener('click',()=>{
        const filter=btn.getAttribute('data-filter') || 'all';
        filterBtns.forEach(b=>{
          const active=b===btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        let visibleIndex=0;
        projectCards.forEach(card=>{
          const cat=card.getAttribute('data-category');
          const matches=filter==='all' || cat===filter;
          card.classList.remove('filter-enter');
          card.style.animationDelay='';
          if(matches){
            card.classList.remove('is-filtered-out');
            card.classList.add('visible');
            if(!prefersReducedMotion){
              void card.offsetWidth;
              card.style.animationDelay=(visibleIndex * 50) + 'ms';
              card.classList.add('filter-enter');
            }
            visibleIndex+=1;
          } else {
            card.classList.add('is-filtered-out');
          }
        });
      });
    });
  }

  // 7. Scroll Reveal & Staggered Cards / Chips / Social Buttons (run once)
  function staggerItems(container){
    if(!container) return;
    const cards=container.querySelectorAll('.stagger-card');
    cards.forEach((el, i)=>{
      setTimeout(()=>el.classList.add('visible'), i * 80);
    });
    const chips=container.querySelectorAll('.chip-pop');
    chips.forEach((el, i)=>{
      setTimeout(()=>el.classList.add('visible'), 100 + i * 45);
    });
    const socials=container.querySelectorAll('.social-btn');
    socials.forEach((el, i)=>{
      setTimeout(()=>el.classList.add('visible'), 120 + i * 80);
    });
  }

  if(prefersReducedMotion){
    document.querySelectorAll('.reveal, .stagger-card, .chip-pop, .social-btn').forEach(el=>el.classList.add('visible'));
  } else {
    const heroSection=document.getElementById('home');
    setTimeout(()=>staggerItems(heroSection), 220);

    const revealObserver=new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('visible');
          staggerItems(entry.target);
          revealObserver.unobserve(entry.target);
        }
      });
    },{threshold:0.08});
    document.querySelectorAll('.reveal').forEach(sec=>revealObserver.observe(sec));
  }

  // 8. Contact form (Google Apps Script Web App)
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

  // 9. Lightweight particle background (static subtle frame on phones & reduced motion)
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
        ? Math.min(14, Math.max(8, Math.floor(w*h/85000)))
        : Math.max(24, Math.floor(w*h/95000));
      for(let i=0;i<count;i++){
        particles.push({
          x:Math.random()*w,
          y:Math.random()*h,
          r:Math.random()*1.5+0.6,
          vx:(Math.random()-0.5)*0.3,
          vy:(Math.random()-0.5)*0.3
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
