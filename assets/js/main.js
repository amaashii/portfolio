// Main interactions for portfolio
document.addEventListener('DOMContentLoaded',()=>{
  // Elements
  const navWrap=document.querySelector('.nav-wrap');
  const hamburger=document.getElementById('hamburger');
  const navLinks=document.getElementById('nav-links');
  const navAnchors=document.querySelectorAll('.nav-links a');
  const sections=document.querySelectorAll('main section[id]');

  const prefersReducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhoneOrCoarse=window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;

  // Mobile navigation drawer helpers
  function setMenuOpen(open){
    if(!hamburger || !navLinks) return;
    navLinks.classList.toggle('show', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.textContent = open ? '✕' : '☰';
  }

  if(hamburger && navLinks){
    hamburger.addEventListener('click',()=>{
      const isOpen=navLinks.classList.contains('show');
      setMenuOpen(!isOpen);
    });

    // Close when tapping/clicking outside header/menu
    document.addEventListener('click',(e)=>{
      if(navLinks.classList.contains('show') && navWrap && !navWrap.contains(e.target)){
        setMenuOpen(false);
      }
    });

    // Close on Escape key
    document.addEventListener('keydown',(e)=>{
      if(e.key==='Escape' && navLinks.classList.contains('show')){
        setMenuOpen(false);
        hamburger.focus();
      }
    });

    // Reset menu state when crossing desktop nav breakpoint
    const desktopNavMq=window.matchMedia('(min-width: 900px)');
    const handleNavMq=(e)=>{ if(e.matches) setMenuOpen(false); };
    if(desktopNavMq.addEventListener) desktopNavMq.addEventListener('change', handleNavMq);
    else desktopNavMq.addListener(handleNavMq);
  }

  // Sticky nav scrolled state
  function updateHeaderScroll(){
    if(!navWrap) return;
    navWrap.classList.toggle('scrolled', window.scrollY > 12);
  }
  updateHeaderScroll();
  window.addEventListener('scroll', updateHeaderScroll, {passive:true});

  // Smooth scroll for internal links
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click',e=>{
      const href=a.getAttribute('href');
      if(href && href.length>1 && href.startsWith('#')){
        const el=document.querySelector(href);
        if(el){
          e.preventDefault();
          el.scrollIntoView({behavior: prefersReducedMotion ? 'auto' : 'smooth', block:'start'});
          setMenuOpen(false);
        }
      }
    });
  });

  // Typing animation (short)
  const typedEl=document.getElementById('typed');
  const phrases=["Building modern web and mobile experiences."];
  let ti=0, ci=0;
  function type(){
    const p=phrases[ti];
    typedEl.textContent=p.slice(0,ci++);
    if(ci>p.length){ci=0;ti=(ti+1)%phrases.length;setTimeout(type,1600);} else setTimeout(type,36);
  }
  if(typedEl){
    if(prefersReducedMotion) typedEl.textContent=phrases[0];
    else type();
  }

  // Reveal & stagger animations
  if(prefersReducedMotion){
    document.querySelectorAll('.reveal').forEach(n=>n.classList.add('visible'));
    document.querySelectorAll('.projects-grid .project-card').forEach(c=>c.classList.add('visible'));
  } else {
    const revealObserver=new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('visible');
        }
      });
    },{threshold:0.08});
    document.querySelectorAll('.reveal').forEach(n=>revealObserver.observe(n));

    const projObserver=new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          const cards=entry.target.querySelectorAll('.project-card');
          cards.forEach((c,i)=>{setTimeout(()=>c.classList.add('visible'), i*120);});
          projObserver.unobserve(entry.target);
        }
      });
    },{threshold:0.08});
    document.querySelectorAll('.projects').forEach(p=>projObserver.observe(p));
  }

  // Active nav highlighting for sections (works on short and tall mobile/desktop sections)
  function setActiveNav(id){
    const link=document.querySelector('.nav-links a[href="#'+id+'"]');
    if(!link) return;
    navAnchors.forEach(a=>{
      a.classList.remove('active');
      a.removeAttribute('aria-current');
    });
    link.classList.add('active');
    link.setAttribute('aria-current','location');
  }

  setActiveNav('home');

  const sectionObserver=new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        setActiveNav(entry.target.id);
      }
    });
  },{rootMargin:'-25% 0px -55% 0px', threshold:0});
  sections.forEach(s=>sectionObserver.observe(s));

  // Back to top
  const topBtn=document.getElementById('back-to-top');
  if(topBtn) topBtn.addEventListener('click',()=>window.scrollTo({top:0,behavior: prefersReducedMotion ? 'auto' : 'smooth'}));

  // Floating badges subtle motion (gentler on phones, disabled when reduced motion is preferred)
  if(!prefersReducedMotion){
    const badgeAmplitude=isPhoneOrCoarse ? -4 : -8;
    const badgeBaseDuration=isPhoneOrCoarse ? 6000 : 4200;
    document.querySelectorAll('.floating-badges .float').forEach((el,i)=>{
      el.style.transitionDelay=(i*80)+'ms';
      el.animate(
        [{transform:'translateY(0)'},{transform:`translateY(${badgeAmplitude}px)`},{transform:'translateY(0)'}],
        {duration:badgeBaseDuration + i*450, iterations:Infinity, easing:'ease-in-out'}
      );
    });
  }

  // Contact handler with EmailJS or Formspree
  window.handleContact = async function(e){
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type=submit]');
    const formData = new FormData(form);
    const name = formData.get('name')?.trim();
    const email = formData.get('email')?.trim();
    const subject = formData.get('subject')?.trim() || '(No subject)';
    const message = formData.get('message')?.trim();
    if(!name || !email || !message){
      alert('Please complete name, email and message.');
      return false;
    }

    function setLoading(on){
      if(submitBtn){submitBtn.disabled=on; submitBtn.textContent = on ? 'Sending...' : 'Send Message';}
    }

    setLoading(true);
    const cfg = window.SITE_CONFIG || {};
    try{
      // EmailJS path
      if(cfg.EMAILJS && cfg.EMAILJS.USER_ID && cfg.EMAILJS.SERVICE_ID && cfg.EMAILJS.TEMPLATE_ID && window.emailjs){
        if(!window.emailjs.__initialized) { emailjs.init(cfg.EMAILJS.USER_ID); window.emailjs.__initialized = true; }
        const templateParams = {from_name:name, from_email:email, subject, message, reply_to: email};
        await emailjs.send(cfg.EMAILJS.SERVICE_ID, cfg.EMAILJS.TEMPLATE_ID, templateParams);
        alert('Message sent successfully! ✨');
        form.reset();
        setLoading(false);
        return false;
      }

      // Formspree path
      if(cfg.FORMSPREE_ENDPOINT){
        const resp = await fetch(cfg.FORMSPREE_ENDPOINT, {method:'POST', body:formData, headers:{'Accept':'application/json'}});
        const json = await resp.json();
        if(resp.ok){ alert('Message sent successfully! ✨'); form.reset(); setLoading(false); return false; }
        throw new Error((json && json.error) ? json.error : 'Formspree error');
      }

      // No integration configured
      alert('Contact form is not configured. Please add EmailJS or Formspree credentials in assets/js/config.js');
      setLoading(false);
      return false;

    }catch(err){
      console.error(err);
      alert('Something went wrong. Please try again.');
      setLoading(false);
      return false;
    }
  };

  // Particle background (lightweight; reduced density/speed on phones, static on reduced motion)
  const canvas=document.getElementById('bg-canvas');
  if(canvas){
    const ctx=canvas.getContext('2d');
    let w,h,particles=[];
    function onResize(){
      w=canvas.width=window.innerWidth;
      h=canvas.height=window.innerHeight;
      particles=[];
      const mobileNow=window.innerWidth < 768 || isPhoneOrCoarse;
      const count=mobileNow
        ? Math.min(16, Math.max(10, Math.floor(w*h/70000)))
        : Math.max(28, Math.floor(w*h/90000));
      const speedScale=mobileNow ? 0.2 : 0.35;
      for(let i=0;i<count;i++){
        particles.push({
          x:Math.random()*w,
          y:Math.random()*h,
          r:Math.random()*1.6+0.6,
          vx:(Math.random()-0.5)*speedScale,
          vy:(Math.random()-0.5)*speedScale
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
        p.x+=p.vx;p.y+=p.vy;
        if(p.x<0)p.x=w; if(p.x>w)p.x=0;
        if(p.y<0)p.y=h; if(p.y>h)p.y=0;
      }
      drawFrame();
      requestAnimationFrame(loop);
    }
    onResize();
    window.addEventListener('resize',()=>{
      onResize();
      if(prefersReducedMotion) drawFrame();
    });
    if(prefersReducedMotion) drawFrame();
    else loop();
  }
});
