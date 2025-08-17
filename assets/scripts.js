// JS-mode
document.documentElement.classList.add('js');

// =========== Mobile Nav Drawer =========== //
const nav = document.getElementById('nav');
const hamburger = document.getElementById('hamburger');
const overlay = document.getElementById('nav-overlay');

function openNav(){
  document.body.classList.add('nav-open');
  hamburger?.classList.add('is-open');
  hamburger?.setAttribute('aria-expanded','true');
  overlay && (overlay.hidden = false);
  // فوکوس روی اولین لینک
  const firstLink = nav?.querySelector('a');
  setTimeout(()=>firstLink?.focus(), 100);
}
function closeNav(){
  document.body.classList.remove('nav-open');
  hamburger?.classList.remove('is-open');
  hamburger?.setAttribute('aria-expanded','false');
  overlay && (overlay.hidden = true);
}
hamburger?.addEventListener('click', ()=>{
  if (document.body.classList.contains('nav-open')) closeNav(); else openNav();
});
overlay?.addEventListener('click', closeNav);
document.addEventListener('keydown', (e)=>{ if (e.key === 'Escape') closeNav(); });
// ریست روی ریسایز به دسکتاپ
window.addEventListener('resize', ()=>{
  if (window.innerWidth > 980) closeNav();
});

// =========== Reveal on scroll (اگر قبلاً داری نگه دار) =========== //
const io = new IntersectionObserver((entries)=>{
  entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('reveal-in'); io.unobserve(en.target); } });
},{threshold:0.12});
document.querySelectorAll('[data-reveal]').forEach(el=>io.observe(el));

// =========== Pointer glow برای دکمه‌ها (اگر داری نگه دار) =========== //
document.querySelectorAll('.glow').forEach(btn=>{
  btn.addEventListener('pointermove', (e)=>{
    const r = btn.getBoundingClientRect();
    btn.style.setProperty('--x', (e.clientX - r.left) + 'px');
    btn.style.setProperty('--y', (e.clientY - r.top) + 'px');
  });
});

// =========== Gallery image fade-in (بدون CLS) =========== //
const gImgs = document.querySelectorAll('#gallery-grid img');
gImgs.forEach(img=>{
  const onLoad = ()=> img.classList.add('img-loaded');
  if (img.complete) onLoad(); else img.addEventListener('load', onLoad, { once:true });
});

// =========== Steam Canvas و فیلترهای منو (کدهای قبلی‌ات) =========== //
// ... بقیه کدهایی که قبلاً برای بک‌گراند بخار و فیلترهای صفحه منو نوشته بودم را دست‌نخورده بگذار.

/* Reveal on scroll */
const i = new IntersectionObserver((entries)=>{
  entries.forEach(en=>{
    if (en.isIntersecting){ en.target.classList.add('reveal-in'); io.unobserve(en.target); }
  });
},{threshold:0.12});
document.querySelectorAll('[data-reveal]').forEach(el=>io.observe(el));

/* Smooth anchors */
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click', (e)=>{
    const id = a.getAttribute('href');
    if (id && id.length>1 && document.querySelector(id)){
      e.preventDefault();
      document.querySelector(id).scrollIntoView({behavior:'smooth', block:'start'});
    }
  });
});

/* Steam canvas background */
let canvas, ctx, particles=[], reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function initSteam(){
  if (reduceMotion) return;
  canvas = document.getElementById('bg-steam');
  if (!canvas) return;
  ctx = canvas.getContext('2d');
  resize();
  createParticles();
  animate();
  window.addEventListener('resize', resize);
}
function resize(){
  if (!canvas) return;
  const dpr = Math.min(2, window.devicePixelRatio||1);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
function createParticles(){
  const count = Math.floor((innerWidth*innerHeight)/45000)+60;
  particles = Array.from({length:count},()=>({
    x: Math.random()*innerWidth,
    y: innerHeight + Math.random()*200,
    r: 8 + Math.random()*18,
    a: .06 + Math.random()*0.05,
    vx: (Math.random()*0.6 - 0.3),
    vy: - (0.3 + Math.random()*0.6),
    off: Math.random()*Math.PI*2
  }));
}
function animate(){
  if (!ctx) return;
  requestAnimationFrame(animate);
  ctx.clearRect(0,0,innerWidth,innerHeight);
  particles.forEach(p=>{
    p.x += p.vx + Math.sin(Date.now()*0.001 + p.off)*0.2;
    p.y += p.vy;
    if (p.y < -50){ p.y = innerHeight + 50; p.x = Math.random()*innerWidth; }
    const grd = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);
    grd.addColorStop(0, 'rgba(245,158,11,'+p.a+')');  // saffron
    grd.addColorStop(1, 'rgba(239,68,68,0)');         // ember fade
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
  });
}
initSteam();

/* Menu page filters (if present) */
const menuGrid = document.getElementById('menu-grid');
if (menuGrid){
  const chips = document.querySelectorAll('.chips .chip');
  const vegOnly = document.getElementById('vegOnly');
  const spicyOnly = document.getElementById('spicyOnly');
  const search = document.getElementById('search');
  const sort = document.getElementById('sort');
  function applyFilters(){
    const cat = document.querySelector('.chips .chip-active')?.dataset.filter || 'all';
    const q = (search?.value || '').trim();
    let dishes = Array.from(menuGrid.querySelectorAll('.dish'));
    dishes.forEach(d=>{
      const matchCat = (cat==='all') || d.dataset.cat === cat;
      const matchVeg = !vegOnly?.checked || d.dataset.veg === 'true';
      const matchSpicy = !spicyOnly?.checked || d.dataset.spicy === 'true';
      const matchSearch = !q || d.querySelector('h3')?.textContent?.includes(q);
      d.style.display = (matchCat && matchVeg && matchSpicy && matchSearch) ? '' : 'none';
    });
    // sort visible
    const visible = dishes.filter(d=>d.style.display!=='none');
    const val = sort?.value || 'popular';
    visible.sort((a,b)=>{
      if (val==='price-asc') return (+a.dataset.price) - (+b.dataset.price);
      if (val==='price-desc') return (+b.dataset.price) - (+a.dataset.price);
      return (+b.dataset.pop) - (+a.dataset.pop);
    }).forEach(el=>menuGrid.appendChild(el));
  }
  chips.forEach(c=>c.addEventListener('click', ()=>{
    chips.forEach(x=>x.classList.remove('chip-active'));
    c.classList.add('chip-active'); applyFilters();
  }));
  vegOnly?.addEventListener('change', applyFilters);
  spicyOnly?.addEventListener('change', applyFilters);
  search?.addEventListener('input', applyFilters);
  sort?.addEventListener('change', applyFilters);
  applyFilters();
}

/* Reserve form (demo) */
const reserveForm = document.getElementById('reserve-form');
reserveForm?.addEventListener('submit',(e)=>{
  e.preventDefault();
  alert('رزرو شما ثبت شد! web mania منتظر شماست.');
  reserveForm.reset();
});
