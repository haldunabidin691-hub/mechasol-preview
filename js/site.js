(() => {
  document.documentElement.classList.add('js');
  const btn = document.querySelector('.menu-btn');
  const nav = document.querySelector('.nav');
  const fitMenu = () => {
    if (!nav || !nav.classList.contains('open')) return;
    const top = Math.ceil(nav.getBoundingClientRect().top);
    document.documentElement.style.setProperty('--menu-top', top + 'px');
  };
  if (btn && nav) {
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
      fitMenu();
    });
  }
  document.querySelectorAll('.nav-item > button').forEach((button) => {
    button.addEventListener('click', () => {
      const parent = button.parentElement;
      const open = parent.classList.toggle('open');
      button.setAttribute('aria-expanded', String(open));
      document.querySelectorAll('.nav-item.open').forEach((o) => { if (o !== parent) { o.classList.remove('open'); } });
      fitMenu();
    });
  });
  window.addEventListener('resize', fitMenu);

  // scroll reveal
  const reveal = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveal.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    reveal.forEach((el) => io.observe(el));
  } else {
    reveal.forEach((el) => el.classList.add('in'));
  }

  // work gallery filters
  const filterButtons = document.querySelectorAll('[data-work-filter]');
  const workGrid = document.querySelector('#work-grid');
  if (filterButtons.length && workGrid) {
    const cards = [...workGrid.querySelectorAll('.work-card')];
    const count = document.querySelector('#work-count');
    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.dataset.workFilter;
        filterButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
        let shown = 0;
        cards.forEach((card) => {
          const tags = (card.dataset.tags || '').split(' ');
          const visible = filter === 'all' || tags.includes(filter);
          card.hidden = !visible;
          if (visible) shown += 1;
        });
        if (count) count.textContent = String(shown);
      });
    });
  }

  // lightbox for galleries
  const lightbox = document.querySelector('#work-lightbox');
  if (lightbox) {
    const image = lightbox.querySelector('img');
    const caption = lightbox.querySelector('p');
    const close = () => { lightbox.hidden = true; image.removeAttribute('src'); };
    document.querySelectorAll('.work-open').forEach((button) => {
      button.addEventListener('click', () => {
        image.src = button.dataset.src;
        image.alt = button.dataset.cap || '';
        image.style.maxWidth = '';
        caption.textContent = button.dataset.cap || '';
        lightbox.hidden = false;
      });
    });
    lightbox.querySelector('.work-lightbox-close').addEventListener('click', close);
    lightbox.addEventListener('click', (event) => { if (event.target === lightbox) close(); });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !lightbox.hidden) close(); });
    const prev = lightbox.querySelector('.lb-prev');
    const next = lightbox.querySelector('.lb-next');
    if (prev && next && !document.querySelector('script[src*="albums.js"]')) {
      let list = [];
      let cur = 0;
      const show = () => {
        const b = list[cur];
        if (!b) return;
        image.src = b.dataset.src;
        image.alt = b.dataset.cap || '';
        caption.textContent = b.dataset.cap || '';
      };
      const step = (d) => { if (!list.length) return; cur = (cur + d + list.length) % list.length; show(); };
      document.querySelectorAll('.work-open').forEach((button) => {
        button.addEventListener('click', () => {
          list = [...document.querySelectorAll('.work-open')];
          cur = Math.max(0, list.indexOf(button));
        });
      });
      prev.addEventListener('click', (event) => { event.stopPropagation(); step(-1); });
      next.addEventListener('click', (event) => { event.stopPropagation(); step(1); });
      document.addEventListener('keydown', (event) => {
        if (lightbox.hidden) return;
        if (event.key === 'ArrowLeft') step(-1);
        if (event.key === 'ArrowRight') step(1);
      });
    }
  }

  // references table
  const table = document.querySelector('#ref-body');
  if (!table || !window.MECHASOL_REFS) return;
  const lang = document.documentElement.lang === 'en' ? 'en' : 'tr';
  const q = document.querySelector('#ref-q');
  const country = document.querySelector('#ref-country');
  const year = document.querySelector('#ref-year');
  const cat = document.querySelector('#ref-cat');
  const count = document.querySelector('#ref-count');
  const rows = window.MECHASOL_REFS;
  const countries = [...new Set(rows.map((r) => r.country[lang]))].sort((a, b) => a.localeCompare(b, lang));
  const years = [...new Set(rows.map((r) => r.year))].sort((a, b) => String(b).localeCompare(String(a)));
  const cats = [...new Set(rows.map((r) => r.cat[lang]))].sort((a, b) => a.localeCompare(b, lang));
  const fill = (el, values, all) => { el.innerHTML = '<option value="">' + all + '</option>' + values.map((v) => '<option>' + v + '</option>').join(''); };
  fill(country, countries, lang === 'en' ? 'All countries' : 'Tüm ülkeler');
  fill(year, years, lang === 'en' ? 'All years' : 'Tüm yıllar');
  fill(cat, cats, lang === 'en' ? 'All categories' : 'Tüm kategoriler');
  const norm = (v) => String(v || '').toLocaleLowerCase(lang).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function render() {
    const query = norm(q.value);
    const filtered = rows.filter((r) => {
      const hay = norm([r.year, r.country.tr, r.country.en, r.client, r.title.tr, r.title.en, r.detail, r.cat.tr, r.cat.en].join(' '));
      return (!query || hay.includes(query)) && (!country.value || r.country[lang] === country.value) && (!year.value || String(r.year) === year.value) && (!cat.value || r.cat[lang] === cat.value);
    });
    if (count) count.textContent = String(filtered.length);
    const labels = lang === 'en' ? ['Year', 'Country', 'Client', 'Scope', 'Category'] : ['Yıl', 'Ülke', 'Müşteri', 'İş', 'Kategori'];
    table.innerHTML = filtered.map((r) => '<tr>' +
      '<td data-label="' + labels[0] + '">' + r.year + '</td>' +
      '<td data-label="' + labels[1] + '">' + r.country[lang] + '</td>' +
      '<td data-label="' + labels[2] + '">' + (r.client || '—') + '</td>' +
      '<td data-label="' + labels[3] + '"><strong>' + r.title[lang] + '</strong><br>' + (r.detail || '') + '</td>' +
      '<td data-label="' + labels[4] + '">' + r.cat[lang] + '</td></tr>').join('') || '<tr><td colspan="5">' + (lang === 'en' ? 'No matching projects.' : 'Eşleşen proje yok.') + '</td></tr>';
  }
  [q, country, year, cat].forEach((el) => el && el.addEventListener('input', render));
  render();
})();


(() => {
  const slides = [...document.querySelectorAll('.hero-slides .hero-photo')];
  if (slides.length < 2) return;
  const prev = document.querySelector('.hero-prev');
  const next = document.querySelector('.hero-next');
  const dots = document.querySelector('.hero-dots');
  let i = 0;
  let timer;
  slides.forEach((_, n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', String(n + 1));
    b.addEventListener('click', () => go(n));
    dots.appendChild(b);
  });
  const paint = () => {
    document.querySelector('.hero-slides').style.transform = 'translateX(' + (-i * (100 / slides.length)) + '%)';
    [...dots.children].forEach((b, n) => b.setAttribute('aria-current', n === i ? 'true' : 'false'));
  };
  const go = (n) => {
    i = (n + slides.length) % slides.length;
    paint();
    restart();
  };
  const restart = () => {
    clearInterval(timer);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer = setInterval(() => go(i + 1), 4500);
  };
  prev && prev.addEventListener('click', () => go(i - 1));
  next && next.addEventListener('click', () => go(i + 1));
  paint();
  restart();
})();

(() => {
  const header = document.querySelector('.header');
  if (!header) return;
  const paint = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  paint();
  window.addEventListener('scroll', paint, { passive: true });
})();
