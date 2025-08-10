
// Enhanced interactions: hero media, sticky header, modal, audio toggle, reveals, testimonials auto-scroll
document.addEventListener('DOMContentLoaded', async ()=>{
  const cfg = window.SiteConfig || {};
  // Hero media detection (checks common extensions)
  async function findHeroMedia(basename){
    const exts = ['mp4','webm','gif','jpg','jpeg','png','webp'];
    for(const ext of exts){
      const url = basename.replace(/\.[^/.]+$/, '') + '.' + ext;
      try{
        const res = await fetch(url, {method:'HEAD'});
        if(res.ok) return {url, ext};
      }catch(e){}
    }
    return null;
  }
  const heroEl = document.querySelector('.hero');
  if(heroEl){
    const found = await findHeroMedia(cfg.defaultHeroImage || 'images/hero-poster.jpg');
    if(found){
      if(found.ext === 'mp4' || found.ext === 'webm'){
        const vid = document.createElement('video');
        vid.src = found.url; vid.autoplay = true; vid.loop = true; vid.muted = true; vid.playsInline = true;
        vid.style.position='absolute'; vid.style.inset=0; vid.style.width='100%'; vid.style.height='100%'; vid.style.objectFit='cover'; vid.style.zIndex='1';
        heroEl.prepend(vid);
      } else {
        heroEl.style.backgroundImage = 'url("'+found.url+'")';
      }
    }
  }

  // Sticky header style change on scroll
  const header = document.querySelector('.site-header');
  function checkScroll(){
    if(window.scrollY > 80){
      header.style.background = 'linear-gradient(90deg, rgba(16,24,20,0.96), rgba(59,46,34,0.96))';
      header.style.boxShadow = '0 10px 30px rgba(0,0,0,0.6)';
    } else {
      header.style.background = 'transparent';
      header.style.boxShadow = 'none';
    }
    document.querySelectorAll('.to-top').forEach(b=> b.style.display = (window.scrollY>300)?'block':'none');
  }
  checkScroll();
  window.addEventListener('scroll', checkScroll);

  // Mobile nav toggle
  document.querySelectorAll('.hamburger').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const m = document.querySelector('.mobile-nav');
      m.style.display = (m.style.display === 'block') ? 'none' : 'block';
    });
  });

  // Parallax layers subtle movement
  const layers = document.querySelectorAll('.layer');
  window.addEventListener('scroll', ()=>{
    const sc = window.scrollY;
    layers.forEach((l,i)=>{
      const speed = 0.02 + i*0.01;
      l.style.transform = 'translateY(' + (sc * speed) + 'px)';
    });
  });

  // Modal quick view
  function openModal(img, title, desc){
    const modal = document.querySelector('.modal');
    modal.querySelector('img').src = img || 'images/product1.jpg';
    modal.querySelector('h3').textContent = title || 'Product';
    modal.querySelector('.desc').textContent = desc || '';
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal(){
    const modal = document.querySelector('.modal');
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
  }
  document.querySelectorAll('.card').forEach(card=>{
    card.addEventListener('click', ()=> openModal(card.querySelector('img')?.src, card.getAttribute('data-title') || card.querySelector('h4')?.innerText, card.querySelector('.desc')?.innerText || ''));
  });
  document.querySelectorAll('.modal, .modal .close').forEach(el=> el.addEventListener('click', (e)=> {
    if(e.target.classList && (e.target.classList.contains('modal') || e.target.classList.contains('close'))) closeModal();
  }));

  // Testimonials auto-scroll (gentle)
  const tstrip = document.querySelector('.testimonials');
  if(tstrip){
    let pos = 0;
    setInterval(()=>{
      pos += 300;
      if(pos > (tstrip.scrollWidth - tstrip.clientWidth)) pos = 0;
      tstrip.scrollTo({left: pos, behavior:'smooth'});
    }, 3500);
  }

  // Audio toggle & lazy load
  const audioToggle = document.querySelector('.audio-toggle');
  let audioElem = null;
  if(audioToggle){
    audioElem = new Audio(cfg.audioSrc || 'audio/nature.wav');
    audioElem.loop = true; audioElem.volume = 0.22; audioElem.muted = true;
    audioToggle.addEventListener('click', ()=>{
      if(audioElem.muted){ audioElem.muted = false; audioToggle.textContent = '🔊'; } else { audioElem.muted = true; audioToggle.textContent = '🔈'; }
    });
  }

  // IntersectionObserver for reveal animations
  const observer = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.style.opacity = 1;
        entry.target.style.transform = 'translateY(0px)';
        observer.unobserve(entry.target);
      }
    });
  }, {threshold: 0.12});

  document.querySelectorAll('.section, .card, .testimonial, .glass').forEach(el=>{
    el.style.opacity = 0; el.style.transform = 'translateY(18px)'; el.style.transition = 'opacity 600ms ease, transform 600ms ease';
    observer.observe(el);
  });

  // Search inputs
  document.querySelectorAll('[data-search-input]').forEach(inp=>{
    inp.addEventListener('input', (e)=>{
      const q = e.target.value.toLowerCase();
      const target = document.querySelector(inp.getAttribute('data-search-target'));
      if(!target) return;
      target.querySelectorAll('.card, .testimonial').forEach(el=>{
        const text = el.innerText.toLowerCase();
        el.style.display = text.includes(q)?'block':'none';
      });
    });
  });

  // Truncate long text in cards (safety)
  document.querySelectorAll('.card h4, .card p').forEach(el=>{
    if(el.innerText.length > 220) el.innerText = el.innerText.slice(0,216) + '...';
  });

  // Smooth page fade in
  document.body.style.opacity = 0;
  setTimeout(()=>{ document.body.style.transition = 'opacity 420ms ease'; document.body.style.opacity = 1; }, 10);
});
