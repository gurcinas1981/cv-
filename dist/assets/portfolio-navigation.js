(() => {
  const root = new URL('../', document.currentScript.src);
  const pendingKey = 'portfolio-navigation-pending';
  const groups = {
    'extensions-conversions': ['arnot-hill-road', 'the-old-vicarage'],
    'technical-design': ['bungalow-extension', 'acres-farm'],
  };
  const mainProjects = [
    'stoneleigh-farm', 'netherhouse-mews', 'nuncargate-collection', 'other-projects',
    'extensions-conversions', 'technical-design',
  ];

  function pagePath(url) {
    return url.pathname.replace(/\/index\.html$/, '/').replace(/\/?$/, '/');
  }

  function projectUrl(slug) {
    return new URL('projects/' + slug + '/', root);
  }

  const routes = new Set([pagePath(root), ...[...mainProjects, ...Object.values(groups).flat()].map(slug => pagePath(projectUrl(slug)))]);
  const current = new URL(location.href);
  const route = pagePath(current);
  const slug = current.pathname.split('/').filter(Boolean).findLast(part => part !== 'index.html');
  const category = Object.keys(groups).find(group => groups[group].includes(slug));
  const parent = category ? projectUrl(category) : new URL('#projects', root);
  const siblings = groups[category] || mainProjects;
  const siblingIndex = siblings.indexOf(slug);
  let trail = history.state?.portfolioTrail || [];
  let restoreOnShow;

  function setPending(record) {
    try {
      sessionStorage.setItem(pendingKey, JSON.stringify(record));
    } catch {
      // Ordinary links and native Back remain available when storage is disabled.
    }
  }

  function acceptPending() {
    try {
      const record = JSON.parse(sessionStorage.getItem(pendingKey));
      if (!record || record.target !== route || record.expires < Date.now()) return;
      sessionStorage.removeItem(pendingKey);
      trail = record.trail;
      restoreOnShow = record.position;
      history.replaceState({ ...history.state, portfolioTrail: trail }, '');
    } catch {
      // A visit can start directly at any portfolio page.
    }
  }

  function matchingLinks(href) {
    return [...document.links].filter(link => link.href === href);
  }

  function capture(link) {
    const visible = link && !link.closest('dialog') && link.getClientRects().length;
    return {
      x: scrollX,
      y: scrollY,
      href: visible ? link.href : null,
      linkIndex: visible ? matchingLinks(link.href).indexOf(link) : -1,
      offset: visible ? link.getBoundingClientRect().top : 0,
    };
  }

  function restore(position) {
    requestAnimationFrame(() => {
      const link = position.href && matchingLinks(position.href)[position.linkIndex];
      const top = link?.getClientRects().length
        ? scrollY + link.getBoundingClientRect().top - position.offset
        : position.y;
      link?.focus({ preventScroll: true });
      window.scrollTo({ left: position.x, top, behavior: 'instant' });
    });
  }

  function linkTo(url, label, back = false) {
    const link = document.createElement('a');
    link.href = url;
    link.textContent = label;
    if (back) link.dataset.portfolioReturn = '';
    return link;
  }

  function addPageNavigation() {
    if (!routes.has(route) || route === pagePath(root)) return;
    const mastheadBack = document.querySelector('.portfolio-home');
    if (mastheadBack) {
      mastheadBack.href = parent.href;
      mastheadBack.dataset.portfolioReturn = '';
    }
    if (category) {
      const sections = document.querySelector('.section-nav ol');
      const item = document.createElement('li');
      item.append(linkTo(root, 'Go to main page', true));
      sections?.append(item);
    }

    const bar = document.createElement('nav');
    bar.className = 'portfolio-page-navigation';
    bar.setAttribute('aria-label', 'Project navigation');
    const backTarget = trail.at(-1)?.url || parent;
    bar.append(linkTo(backTarget, 'Back', true));
    if (siblingIndex > 0) bar.append(linkTo(projectUrl(siblings[siblingIndex - 1]), 'Previous project'));
    if (siblingIndex >= 0 && siblingIndex < siblings.length - 1) {
      bar.append(linkTo(projectUrl(siblings[siblingIndex + 1]), 'Next project'));
    }
    bar.append(linkTo(root, 'Go to main page', true));
    const main = document.querySelector('main');
    if (main) main.after(bar);

    for (const link of document.querySelectorAll('a')) {
      if (link.href === new URL('#projects', root).href || link.textContent.trim() === 'Back to Main') {
        link.dataset.portfolioReturn = '';
      }
    }
  }

  acceptPending();
  addPageNavigation();

  window.addEventListener('pageshow', event => {
    const historyTraversal = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
    const position = restoreOnShow || ((event.persisted || historyTraversal) && history.state?.portfolioPosition);
    if (position) restore(position);
    restoreOnShow = undefined;
  });

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href);
    const target = pagePath(url);
    if (url.origin !== root.origin || target === route || !routes.has(target)) return;

    const returning = link.hasAttribute('data-portfolio-return');
    const originIndex = trail.findLastIndex(visit => pagePath(new URL(visit.url)) === target);
    if (returning && originIndex >= 0) {
      const visit = trail[originIndex];
      event.preventDefault();
      const browserNavigation = window.navigation;
      const returnByUrl = () => {
        setPending({ target, trail: trail.slice(0, originIndex), position: visit.position, expires: Date.now() + 30000 });
        location.assign(visit.url);
      };
      if (visit.key && browserNavigation?.entries().some(entry => entry.key === visit.key)) {
        const traversal = browserNavigation.traverseTo(visit.key);
        void traversal.finished.catch(() => {});
        void traversal.committed.catch(error => {
          if (error.name !== 'AbortError') returnByUrl();
        });
      } else {
        returnByUrl();
      }
      return;
    }

    const position = capture(link);
    history.replaceState({ ...history.state, portfolioPosition: position }, '');
    const visit = { url: location.href, key: window.navigation?.currentEntry?.key, position };
    const nextTrail = returning ? [] : [...trail.filter(entry => pagePath(new URL(entry.url)) !== route), visit];
    setPending({ target, trail: nextTrail, expires: Date.now() + 30000 });
  });

  window.portfolioMainLink = () => linkTo(root, 'Go to main page', true);
})();
