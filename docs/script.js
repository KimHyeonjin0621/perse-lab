const masthead = document.querySelector('.masthead');
if (masthead) {
  const syncHeaderShadow = () => masthead.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', syncHeaderShadow, { passive: true });
  window.addEventListener('pageshow', syncHeaderShadow);
  syncHeaderShadow();
}

const toggle = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('.mobile-nav');
if (toggle && mobileNav) {
  const mobileLayout = window.matchMedia('(max-width:950px)');
  const header = toggle.closest('.masthead');
  function setMenuOpen(open) {
    const visible = open && mobileLayout.matches;
    toggle.setAttribute('aria-expanded', String(visible));
    toggle.setAttribute('aria-label', visible ? 'Close navigation' : 'Open navigation');
    mobileNav.inert = !visible;
    mobileNav.classList.toggle('open', visible);
  }
  mobileNav.querySelectorAll('a').forEach((link, index) => {
    link.style.setProperty('--nav-order', index);
    link.addEventListener('click', () => setMenuOpen(false));
  });
  toggle.addEventListener('click', () => setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
    event.preventDefault();
    setMenuOpen(false);
    if (mobileLayout.matches) toggle.focus();
  });
  document.addEventListener('pointerdown', event => {
    if (!header.contains(event.target)) setMenuOpen(false);
  });
  mobileLayout.addEventListener('change', () => {
    const focused = document.activeElement;
    setMenuOpen(false);
    if (!mobileLayout.matches && (mobileNav.contains(focused) || focused === toggle)) {
      const destination = [...header.querySelectorAll('.desktop-nav a')].find(link => link.getAttribute('href') === focused.getAttribute('href'));
      (destination || header.querySelector('.brand')).focus();
    } else if (mobileLayout.matches && focused.closest?.('.desktop-nav')) {
      toggle.focus();
    }
  });
  setMenuOpen(false);
}
const dialog = document.querySelector('.image-dialog');
document.querySelectorAll('[data-enlarge]').forEach(link => {
  link.addEventListener('click', event => {
    if (!dialog?.showModal) return;
    event.preventDefault();
    const img = dialog.querySelector('img');
    img.src = link.getAttribute('href');
    img.alt = link.dataset.enlarge;
    dialog.querySelector('p').textContent = link.dataset.enlarge;
    dialog.showModal();
  });
});
dialog?.querySelector('button').addEventListener('click', () => dialog.close());
dialog?.addEventListener('click', event => {if(event.target === dialog) dialog.close();});
function revealHash(){
  let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
  const target=document.getElementById(id);
  if(!target)return;
  let element=target;
  while(element){if(element.tagName==='DETAILS')element.open=true;element=element.parentElement;}
  target.scrollIntoView({block:'start'});
}
window.addEventListener('hashchange',revealHash);
document.querySelectorAll('a[href$="/#join"]').forEach(link=>link.addEventListener('click',()=>{
  if(link.origin===location.origin && link.pathname===location.pathname) requestAnimationFrame(revealHash);
}));
if(location.hash)revealHash();

// Controls are created on the public page so editable content contains only photos.
document.querySelectorAll('.advisor-gallery').forEach(gallery=>{
  const photos=[...gallery.querySelectorAll('.advisor-photos > img')];
  if(photos.length<2||gallery.querySelector('.portrait-controls'))return;
  gallery.setAttribute('role','region');gallery.setAttribute('aria-label','Portraits of Hyeonjin Kim');
  const controls=document.createElement('div');controls.className='portrait-controls';
  const counter=document.createElement('span');counter.className='portrait-counter';counter.setAttribute('aria-live','polite');counter.setAttribute('aria-atomic','true');
  const next=document.createElement('button');next.type='button';next.className='portrait-next';next.setAttribute('aria-label','Show next portrait of Hyeonjin Kim');
  const nextIcon=document.createElement('span');nextIcon.textContent='›';nextIcon.setAttribute('aria-hidden','true');next.append(nextIcon);
  let index=0;
  function showPhoto(){
    photos.forEach((photo,i)=>{photo.classList.toggle('is-current',i===index);photo.classList.toggle('is-back',i!==index);photo.setAttribute('aria-hidden',String(i!==index));});
    counter.textContent=String(index+1).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0');
    counter.setAttribute('aria-label','Photo '+(index+1)+' of '+photos.length);
  }
  next.addEventListener('click',()=>{index=(index+1)%photos.length;showPhoto();});
  controls.append(counter,next);gallery.append(controls);showPhoto();
});
