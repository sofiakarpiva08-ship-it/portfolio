document.documentElement.classList.add('js');
const menu=document.querySelector('.menu'),nav=document.querySelector('.nav');if(menu&&nav){menu.addEventListener('click',()=>{let open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Закрыть':'Меню'});nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='Меню'}})}
const reveals=document.querySelectorAll('.reveal');if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){let observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.1});reveals.forEach(e=>observer.observe(e))}else reveals.forEach(e=>e.classList.add('visible'));

const mediaLinks = document.querySelectorAll('[data-viewer]');
if (mediaLinks.length && window.HTMLDialogElement) {
  const viewer = document.createElement('dialog');
  viewer.className = 'viewer';
  viewer.setAttribute('aria-label','Просмотр изображения');
  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.textContent = 'Закрыть';
  const picture = document.createElement('img');
  viewer.append(closeButton, picture);
  document.body.append(viewer);

  for (const link of mediaLinks) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      picture.src = link.href;
      picture.alt = link.dataset.caption || link.querySelector('img')?.alt || link.textContent.trim();
      viewer.classList.remove('actual');
      viewer.showModal();
      viewer.scrollTop = viewer.scrollLeft = 0;
    });
  }
  viewer.addEventListener('click', event => {
    if (event.target !== picture) {
      viewer.close();
      return;
    }
    const bounds = picture.getBoundingClientRect();
    const u = (event.clientX - bounds.left) / bounds.width;
    const v = (event.clientY - bounds.top) / bounds.height;
    if (viewer.classList.toggle('actual')) {
      viewer.scrollLeft = picture.naturalWidth * u - event.clientX + 14;
      viewer.scrollTop = picture.naturalHeight * v - event.clientY + 62;
    }
  });
}

// Both the spread and the full-size view show the same selected post.
const feed = document.querySelector('.feed-gallery');
if (feed) {
  const tiles = Array.from(feed.querySelectorAll('.feed-tile'));
  const focus = feed.querySelector('.feed-focus');
  const mainFrame = focus.querySelector('svg');
  const controls = feed.querySelector('.feed-controls');
  const modal = document.createElement('dialog');
  modal.className = 'feed-modal';
  modal.setAttribute('aria-label','Просмотр кадров ленты');
  modal.innerHTML = '<button type="button" class="feed-close" aria-label="Закрыть" autofocus><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 5l14 14m0-14L5 19"/></svg></button><div class="feed-modal-frame" role="img"></div>';
  const enlarged = modal.querySelector('.feed-modal-frame');
  const largeFrame = mainFrame.cloneNode(true);
  enlarged.append(largeFrame);
  modal.append(controls.cloneNode(true));
  document.body.append(modal);
  let current = tiles.findIndex(tile => tile.getAttribute('aria-pressed') === 'true');

  function select(index, animate = true) {
    current = (index + tiles.length) % tiles.length;
    const active = tiles[current];
    const label = active.getAttribute('aria-label').slice(4);
    tiles.forEach(tile => tile.setAttribute('aria-pressed',String(tile === active)));
    for (const frame of [mainFrame, largeFrame]) {
      frame.setAttribute('viewBox', active.querySelector('svg').getAttribute('viewBox'));
    }
    focus.setAttribute('aria-label', 'Увеличить кадр. ' + label);
    enlarged.setAttribute('aria-label', label);
    for (const root of [feed, modal]) {
      root.querySelector('.feed-index').textContent = String(current + 1).padStart(2,'0');
      root.querySelector('.feed-label').textContent = active.dataset.name;
    }
    const target = modal.open ? largeFrame : mainFrame;
    if (animate && target.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      target.animate([{opacity:.55},{opacity:1}], {duration:230, easing:'ease-out'});
    }
  }
  tiles.forEach((tile, index) => tile.addEventListener('click', () => select(index)));
  for (const root of [feed,modal]) {
    root.querySelector('.feed-prev').addEventListener('click', () => select(current - 1));
    root.querySelector('.feed-next').addEventListener('click', () => select(current + 1));
    root.addEventListener('keydown', event => {
      const delta = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-3, ArrowDown:3}[event.key];
      if (!delta || (Math.abs(delta) === 3 && !event.target.matches('.feed-tile'))) return;
      event.preventDefault();
      select(current + delta);
      if (event.target.matches('.feed-tile')) tiles[current].focus({preventScroll:true});
    });
  }
  let swiped = false;
  for (const frame of [focus, enlarged]) {
    let start;
    frame.addEventListener('pointerdown', e => {
      swiped = false;
      start = e.isPrimary ? [e.clientX, e.clientY] : null;
    });
    frame.addEventListener('pointercancel', () => {start = null});
    frame.addEventListener('pointerup', e => {
      if (!start) return;
      const dx = e.clientX - start[0], dy = e.clientY - start[1];
      start = null;
      if (Math.abs(dx) < 32 || Math.abs(dy) > Math.abs(dx)) return;
      swiped = true;
      select(current + (dx > 0 ? -1 : 1));
    });
  }
  focus.addEventListener('click', e => {
    if (swiped && e.detail) return;
    if (modal.showModal) modal.showModal();
    else window.location.assign(mainFrame.querySelector('image').getAttribute('href'));
  });
  modal.querySelector('.feed-close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
  select(current, false);
}
