
(() => {
  // ---- Album viewer (gallery pages) ----
  const index = document.querySelector('#album-index');
  if (index) {
    const views = [...document.querySelectorAll('.album-view')];
    const section = index.closest('section');
    const show = (scroll) => {
      const id = decodeURIComponent(location.hash.replace('#', ''));
      const view = views.find((v) => v.dataset.album === id);
      views.forEach((v) => { v.hidden = v !== view; });
      index.hidden = !!view;
      if (scroll && section) {
        const top = section.getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top: Math.max(0, top), behavior: 'instant' in window ? 'instant' : 'auto' });
      }
    };
    show(!!location.hash);
    window.addEventListener('hashchange', () => show(true));
    document.querySelectorAll('.album-back').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        history.pushState(null, '', location.pathname + location.search);
        show(true);
      });
    });
  }

  // ---- Lightbox with prev / next ----
  const lb = document.querySelector('#work-lightbox');
  if (lb) {
    const img = lb.querySelector('img');
    const cap = lb.querySelector('p');
    let list = [];
    let cur = 0;
    const visibleButtons = () => [...document.querySelectorAll('.work-open')].filter((b) => {
      const card = b.closest('[hidden], .work-card, .proj-card, article, figure');
      let el = b;
      while (el && el !== document.body) { if (el.hidden) return false; el = el.parentElement; }
      return b.offsetParent !== null || true;
    });
    const render = () => {
      const b = list[cur];
      if (!b) return;
      img.src = b.dataset.src;
      img.alt = b.dataset.cap || '';
      if (cap) cap.textContent = b.dataset.cap || '';
    };
    const open = (b) => {
      list = visibleButtons();
      cur = Math.max(0, list.indexOf(b));
      render();
      lb.hidden = false;
      document.body.style.overflow = 'hidden';
    };
    const close = () => { lb.hidden = true; img.removeAttribute('src'); document.body.style.overflow = ''; };
    const step = (d) => { if (!list.length) return; cur = (cur + d + list.length) % list.length; render(); };
    document.addEventListener('click', (e) => {
      const b = e.target.closest('.work-open');
      if (b) { e.preventDefault(); open(b); }
    });
    lb.querySelector('.work-lightbox-close').addEventListener('click', close);
    const prev = lb.querySelector('.lb-prev');
    const next = lb.querySelector('.lb-next');
    if (prev) prev.addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
    if (next) next.addEventListener('click', (e) => { e.stopPropagation(); step(1); });
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    document.addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
  }

  // ---- Completed works: category filter + show more ----
  const grid = document.querySelector('#proj-grid');
  if (grid) {
    const cards = [...grid.querySelectorAll('.proj-card')];
    const buttons = [...document.querySelectorAll('[data-proj-filter]')];
    const more = document.querySelector('#proj-more');
    const count = document.querySelector('#proj-count');
    const STEP = window.innerWidth <= 680 ? 8 : 16;
    let filter = 'all';
    let limit = STEP;
    const apply = () => {
      let shown = 0, matching = 0;
      cards.forEach((c) => {
        const ok = filter === 'all' || c.dataset.cat === filter;
        if (ok) matching += 1;
        const vis = ok && matching <= limit;
        c.hidden = !vis;
        if (vis) shown += 1;
      });
      if (count) count.textContent = String(matching);
      if (more) more.hidden = shown >= matching;
    };
    buttons.forEach((b) => b.addEventListener('click', () => {
      filter = b.dataset.projFilter;
      limit = STEP;
      buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      apply();
    }));
    if (more) more.addEventListener('click', () => { limit += STEP * 2; apply(); });
    apply();
  }
})();
