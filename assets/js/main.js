// Main interactions for portfolio
document.addEventListener('DOMContentLoaded',()=>{
  // Elements
  const hamburger=document.getElementById('hamburger');
  const navLinks=document.getElementById('nav-links');
  const sections=document.querySelectorAll('main section[id]');

  // Hamburger (mobile)
  hamburger.addEventListener('click',()=>navLinks.classList.toggle('show'));

  // Smooth scroll for internal links
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click',e=>{
      const href=a.getAttribute('href');
      if(href.startsWith('#')){
        e.preventDefault();
        const el=document.querySelector(href);
        if(el) el.scrollIntoView({behavior:'smooth',block:'start'});
        navLinks.classList.remove('show');
      }
    })
  })

  // Typing animation (short)
  const typedEl=document.getElementById('typed');
  const phrases=["Building modern web and mobile experiences."];
  let ti=0, ci=0;
  function type(){
    const p=phrases[ti];
    typedEl.textContent=p.slice(0,ci++);
    if(ci>p.length){ci=0;ti=(ti+1)%phrases.length;setTimeout(type,1600);} else setTimeout(type,36);
  }
  if(typedEl) type();

  // Reveal & active nav using IntersectionObserver
  const revealObserver=new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('visible');
      }
    });
  },{threshold:0.12});
  document.querySelectorAll('.reveal').forEach(n=>revealObserver.observe(n));

  // Stagger reveal for project cards
  const projObserver=new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        const cards=entry.target.querySelectorAll('.project-card');
        cards.forEach((c,i)=>{setTimeout(()=>c.classList.add('visible'), i*120)});
        projObserver.unobserve(entry.target);
      }
    })
  },{threshold:0.12});
  document.querySelectorAll('.projects').forEach(p=>projObserver.observe(p));

  // Active nav highlighting for sections
  const sectionObserver=new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      const id=entry.target.id;
      const link=document.querySelector('.nav-links a[href="#'+id+'"]');
      if(entry.isIntersecting){
        document.querySelectorAll('.nav-links a').forEach(a=>a.classList.remove('active'));
        if(link) link.classList.add('active');
      }
    })
  },{threshold:0.45});
  sections.forEach(s=>sectionObserver.observe(s));

  // Back to top
  const topBtn=document.getElementById('back-to-top');
  if(topBtn) topBtn.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));

  // Floating badges subtle motion
  document.querySelectorAll('.floating-badges .float').forEach((el,i)=>{
    el.style.transitionDelay=(i*80)+'ms';
    el.animate([{transform:'translateY(0)'},{transform:'translateY(-8px)'},{transform:'translateY(0)'}],{duration:4200+ i*400,iterations:Infinity,easing:'ease-in-out'});
  });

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
        if(!window.emailjs.__initialized) { emailjs.init(cfg.EMAILJS.USER_ID); window.emailjs.__initialized = true }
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
  }

  // Particle background (lightweight)
  const canvas=document.getElementById('bg-canvas');
  if(canvas){
    const ctx=canvas.getContext('2d');
    let w,h,particles=[];
    function onResize(){w=canvas.width=innerWidth;h=canvas.height=innerHeight;particles=[];for(let i=0;i<Math.max(28,Math.floor(w*h/90000));i++)particles.push({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.6+0.6,vx:(Math.random()-0.5)*0.35,vy:(Math.random()-0.5)*0.35})}
    function loop(){ctx.clearRect(0,0,w,h);for(let p of particles){p.x+=p.vx;p.y+=p.vy;if(p.x<0)p.x=w; if(p.x>w)p.x=0;if(p.y<0)p.y=h; if(p.y>h)p.y=0;ctx.beginPath();ctx.fillStyle='rgba(0,230,255,0.045)';ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}requestAnimationFrame(loop)}
    onResize();window.addEventListener('resize',onResize);loop();
  }
});
