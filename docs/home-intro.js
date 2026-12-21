// Play on entry and explicit reload, but don't interrupt navigation inside the site.
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const home = document.querySelector('#entry-pen');
  const brand = document.querySelector('.masthead .brand');
  const navigation = performance.getEntriesByType('navigation')[0]?.type;
  const internal = document.referrer && new URL(document.referrer).origin === location.origin;
  if (!home || !brand || motion.matches || location.hash || !Element.prototype.animate ||
      navigation === 'back_forward' || (internal && navigation !== 'reload')) return;

  const layer = document.createElement('div');
  layer.className = 'lab-entry';
  layer.setAttribute('aria-hidden', 'true');
  const backdrop = document.createElement('div');
  backdrop.className = 'lab-entry-backdrop';
  const mark = document.createElement('div');
  mark.className = 'brand lab-entry-mark';
  const image = brand.querySelector('img').cloneNode(false);
  image.alt = '';
  mark.append(image);
  const artwork = document.querySelector('#entry-pen')?.content.firstElementChild;
  if (!artwork) return;
  const caption = artwork.cloneNode(true);
  const flightAt = Number(caption.dataset.inkEnd) + 485;
  layer.append(backdrop, mark, caption);
  const events = new AbortController();
  let flight, fallback, ready = false, moving = false;
  function finish() {
    clearTimeout(flight);
    clearTimeout(fallback);
    events.abort();
    layer.remove();
    brand.classList.remove('entry-destination');
  }
  function watch(target, event, handler = finish) {
    target.addEventListener(event, handler, {signal:events.signal});
  }
  // Ignore window layout changes while the browser is opening a new tab.
  for (const event of ['keydown','wheel','pagehide','hashchange']) watch(window,event);
  watch(window, 'scroll', () => { if (scrollY > 0) finish(); });
  watch(document,'pointerdown');
  watch(document,'visibilitychange', () => {
    if (!document.hidden) start();
    else if (moving) finish();
    else if (layer.isConnected) {
      clearTimeout(flight);
      clearTimeout(fallback);
      layer.remove();
      brand.classList.remove('entry-destination');
    }
  });
  watch(motion,'change');
  function start() {
    if (events.signal.aborted || document.hidden || !ready || layer.isConnected) return;
    if (scrollY > 0 || location.hash || motion.matches) { finish(); return; }
    document.body.append(layer);
    brand.classList.add('entry-destination');
    fallback = setTimeout(finish, flightAt + 2550);
    flight = setTimeout(() => {
      moving = true;
      watch(window,'resize');
      const a = mark.getBoundingClientRect(), b = brand.getBoundingClientRect();
      if (!a.width || !b.width) { finish(); return; }
      const timing = {duration:940, easing:'cubic-bezier(.55,0,.2,1)', fill:'forwards'};
      caption.animate([{opacity:1},{opacity:0}],{duration:270,fill:'forwards'});
      backdrop.animate([{opacity:1},{opacity:0}],timing);
      mark.animate([{transform:'none'},{transform:
        'translate('+(b.left-a.left)+'px,'+(b.top-a.top)+'px) scale('+b.width/a.width+')'}],timing)
        .finished.then(finish,finish);
    }, flightAt);
  }
  function logoReady() {
    ready = true;
    start();
  }
  if (image.complete && image.naturalWidth) logoReady();
  else {
    watch(image,'load',logoReady);
    watch(image,'error');
  }
})();
