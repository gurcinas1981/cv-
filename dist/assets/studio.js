(() => {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const header = document.querySelector('.masthead');
  const standardNav = header?.querySelector('nav');

  if (header && 'IntersectionObserver' in window) {
    const marker = document.createElement('span');
    marker.setAttribute('aria-hidden', 'true');
    marker.style.cssText = 'position:absolute;top:100px;width:1px;height:1px;pointer-events:none';
    header.after(marker);
    new IntersectionObserver(([entry]) => {
      header.classList.toggle('studio-compact', entry.boundingClientRect.top < 0 && !entry.isIntersecting);
    }).observe(marker);
  }

  if (standardNav && typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
    const menu = document.createElement('dialog');
    menu.className = 'studio-menu';
    menu.id = 'studio-menu';
    menu.setAttribute('aria-label', 'Site menu');
    menu.innerHTML = '<header><form method="dialog"><button class="studio-menu-close" autofocus>Close menu</button></form></header><nav aria-label="Menu links"></nav>';
    const nav = menu.querySelector('nav');
    const desktopLinks = [...standardNav.querySelectorAll('a')];
    for (const link of desktopLinks) nav.append(link.cloneNode(true));
    document.body.append(menu);

    const toggle = header.querySelector('.studio-menu-button');

    toggle.addEventListener('click', () => {
      menu.showModal();
      toggle.setAttribute('aria-expanded', 'true');
    });
    menu.addEventListener('close', () => toggle.setAttribute('aria-expanded', 'false'));
    nav.addEventListener('click', event => {
      if (event.target.closest('a') && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) menu.close();
    });
    matchMedia('(max-width: 66rem)').addEventListener('change', event => {
      if (!event.matches && menu.open) menu.close();
    });
  }

  for (const image of document.querySelectorAll('.project > img, .portfolio-board a > img, .drawing-card > img, .project-render-stack a > img')) {
    const frame = document.createElement('span');
    frame.className = 'studio-image-frame';
    image.before(frame);
    frame.append(image);
  }

  const posterTargets = document.querySelectorAll('video[data-poster]');
  function showPoster(video) {
    video.poster = video.dataset.poster;
    delete video.dataset.poster;
  }
  if ('IntersectionObserver' in window) {
    const posters = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        showPoster(entry.target);
        posters.unobserve(entry.target);
      }
    }, { rootMargin: '180px' });
    posterTargets.forEach(video => posters.observe(video));
  } else {
    posterTargets.forEach(showPoster);
  }

  const filters = document.querySelector('.studio-filters');
  if (filters) {
    const cards = [...document.querySelectorAll('.project-grid [data-category]')];
    const buttons = [...filters.querySelectorAll('button')];
    const storageKey = 'portfolio-studio-category';
    filters.hidden = false;

    function filter(category, animate = false) {
      const moving = animate && motion.matches;
      const positions = new Map();
      if (moving) {
        for (const card of cards) {
          if (!card.hidden) positions.set(card, card.getBoundingClientRect());
        }
      }
      for (const card of cards) card.hidden = category !== 'all' && category !== card.dataset.category;
      for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === category));
      if (!moving) return;

      for (const card of cards.filter(card => !card.hidden)) {
        const previous = positions.get(card);
        const current = card.getBoundingClientRect();
        const from = previous
          ? { transform: `translate(${previous.x - current.x}px, ${previous.y - current.y}px)` }
          : { transform: 'translateY(8px)', opacity: .25 };
        card.animate([from, { transform: 'none', opacity: 1 }], {
          duration: 480, easing: 'cubic-bezier(.16, 1, .3, 1)',
        });
      }
    }

    try {
      const saved = sessionStorage.getItem(storageKey);
      if (buttons.some(button => button.dataset.filter === saved)) filter(saved);
    } catch {
      // Filtering still works when storage is unavailable.
    }

    filters.addEventListener('click', event => {
      const category = event.target.closest('button')?.dataset.filter;
      if (!category) return;
      filter(category, true);
      try { sessionStorage.setItem(storageKey, category); } catch {}
    });
  }

  if ('IntersectionObserver' in window) {
    const reveals = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        reveals.unobserve(entry.target);
        if (motion.matches) entry.target.classList.add('studio-revealing');
      }
    }, { threshold: .04 });
    for (const element of document.querySelectorAll('.project-grid article, .portfolio-board, .drawing-grid > li, .project-render-stack figure, .sections section > h2, .sections .reading, .cv-heading')) {
      reveals.observe(element);
    }

    const hero = document.querySelector('.studio-home .intro');
    if (hero) {
      const art = hero.querySelector('.hero-slides');
      let frame;
      function paintDepth() {
        frame = undefined;
        const y = motion.matches ? Math.min(20, Math.max(0, scrollY) * .04) : 0;
        art.style.transform = y ? `translateY(${y}px)` : '';
      }
      function scheduleDepth() {
        if (frame === undefined) frame = requestAnimationFrame(paintDepth);
      }
      new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) addEventListener('scroll', scheduleDepth, { passive: true });
        else removeEventListener('scroll', scheduleDepth);
        scheduleDepth();
      }).observe(hero);
      motion.addEventListener('change', scheduleDepth);
    }
  }
})();
