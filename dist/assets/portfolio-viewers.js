(() => {
  if (typeof HTMLDialogElement === 'undefined' || typeof HTMLDialogElement.prototype.showModal !== 'function') return;

  const returnPoints = new WeakMap();

  function open(dialog, trigger = document.activeElement) {
    const scrollParents = [];
    for (let parent = trigger?.parentElement; parent; parent = parent.parentElement) {
      if (parent === document.scrollingElement) break;
      if (parent.scrollHeight > parent.clientHeight || parent.scrollWidth > parent.clientWidth) {
        scrollParents.push({ parent, top: parent.scrollTop, left: parent.scrollLeft });
      }
    }
    const point = { x: scrollX, y: scrollY };
    returnPoints.set(dialog, point);
    dialog.addEventListener('close', () => {
      if (returnPoints.get(dialog) !== point || dialog.open) return;
      returnPoints.delete(dialog);
      trigger?.focus({ preventScroll: true });
      for (const { parent, top, left } of scrollParents) parent.scrollTo({ top, left, behavior: 'instant' });
      window.scrollTo({ top: point.y, left: point.x, behavior: 'instant' });
    }, { once: true });
    dialog.showModal();
  }

  function close(dialog, restore = true) {
    if (!restore) returnPoints.delete(dialog);
    dialog.close();
  }

  function addMainLink(dialog) {
    const form = dialog.querySelector('form[method="dialog"]');
    if (!form || dialog.querySelector('[data-portfolio-return]')) return;
    form.classList.add('portfolio-viewer-actions');
    form.append(window.portfolioMainLink());
  }

  function button(label) {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = label;
    return control;
  }

  function imageZoom(viewport, updateControls) {
    viewport.classList.add('studio-zoom-surface');
    let scale = 1;
    let pinch;

    function setScale(value, point) {
      const image = viewport.querySelector('img');
      if (!image?.naturalWidth) return;
      const next = Math.min(5, Math.max(1, value));
      const box = viewport.getBoundingClientRect();
      const x = point?.clientX ?? box.left + box.width / 2;
      const y = point?.clientY ?? box.top + box.height / 2;
      const padding = getComputedStyle(viewport);
      const left = parseFloat(padding.paddingLeft);
      const top = parseFloat(padding.paddingTop);
      const availableWidth = viewport.clientWidth - left - parseFloat(padding.paddingRight);
      const availableHeight = viewport.clientHeight - top - parseFloat(padding.paddingBottom);
      const fitWidth = Math.min(availableWidth, availableHeight * image.naturalWidth / image.naturalHeight);
      if (fitWidth <= 0) return;

      const before = image.getBoundingClientRect();
      const fittedX = (x - before.left - (scale === 1 ? (before.width - fitWidth) / 2 : 0)) / (fitWidth * scale);
      const fittedHeight = fitWidth * image.naturalHeight / image.naturalWidth;
      const fittedY = (y - before.top - (scale === 1 ? (before.height - fittedHeight) / 2 : 0)) / (fittedHeight * scale);

      scale = next;
      viewport.classList.toggle('studio-zoomed', scale > 1);
      viewport.style.setProperty('--studio-zoom-width', `${fitWidth * scale}px`);
      viewport.scrollTo({
        left: scale > 1 ? fittedX * fitWidth * scale - (x - box.left - left) : 0,
        top: scale > 1 ? fittedY * fittedHeight * scale - (y - box.top - top) : 0,
        behavior: 'instant',
      });
      updateControls(scale, true, true);
    }

    function reset() {
      scale = 1;
      viewport.classList.remove('studio-zoomed');
      viewport.style.removeProperty('--studio-zoom-width');
      viewport.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      const image = viewport.querySelector('img');
      viewport.tabIndex = image ? 0 : -1;
      updateControls(scale, Boolean(image), Boolean(image?.complete && image.naturalWidth));
    }

    viewport.addEventListener('load', event => {
      if (event.target instanceof HTMLImageElement) updateControls(scale, true, Boolean(event.target.naturalWidth));
    }, true);

    const distance = touches => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
    viewport.addEventListener('touchstart', event => {
      if (event.touches.length === 2 && viewport.querySelector('img')) {
        pinch = { distance: distance(event.touches), scale };
      }
    }, { passive: true });
    viewport.addEventListener('touchmove', event => {
      if (!pinch || event.touches.length !== 2 || !pinch.distance) return;
      event.preventDefault();
      const [first, second] = event.touches;
      setScale(pinch.scale * distance(event.touches) / pinch.distance, {
        clientX: (first.clientX + second.clientX) / 2,
        clientY: (first.clientY + second.clientY) / 2,
      });
    }, { passive: false });
    viewport.addEventListener('touchend', () => { pinch = undefined; });
    viewport.addEventListener('touchcancel', () => { pinch = undefined; });
    viewport.addEventListener('click', event => {
      if (event.target instanceof HTMLImageElement) setScale(scale > 1 ? 1 : 2.25, event);
    });
    return { reset, isZoomed: () => scale > 1, setScale, zoomIn: () => setScale(scale * 1.65) };
  }

  function zoomControl(viewport, toolbar) {
    const zoom = button('Zoom in');
    const fit = button('Zoom out');
    viewport.classList.add('portfolio-media-viewport');
    viewport.setAttribute('aria-label', 'Image preview');
    const view = imageZoom(viewport, (scale, visible, loaded) => {
      zoom.hidden = fit.hidden = !visible;
      zoom.disabled = !loaded || scale >= 5;
      fit.disabled = scale === 1;
    });
    zoom.addEventListener('click', view.zoomIn);
    fit.addEventListener('click', () => view.setScale(1));
    toolbar.prepend(zoom, fit);
    view.reset();
    return view;
  }

  function bindGallery(links) {
    if (!links.length) return;
    const viewer = document.createElement('dialog');
    viewer.className = 'plot-viewer portfolio-image-viewer';
    viewer.setAttribute('aria-labelledby', 'portfolio-image-title');
    viewer.innerHTML = `<header>
      <h3 id="portfolio-image-title" aria-live="polite"></h3>
      <div class="portfolio-viewer-actions">
        <button type="button" data-previous>Previous</button>
        <button type="button" data-next>Next</button>
        <a data-original target="_blank" rel="noopener">Open original</a>
        <form method="dialog"><button autofocus>Close</button></form>
      </div>
    </header>
    <div class="plot-viewer-media"><img alt=""></div>`;
    document.body.append(viewer);
    addMainLink(viewer);
    const viewport = viewer.querySelector('.plot-viewer-media');
    const title = viewer.querySelector('h3');
    const image = viewport.querySelector('img');
    const toolbar = viewer.querySelector('.portfolio-viewer-actions');
    const zoom = zoomControl(viewport, toolbar);
    const previous = toolbar.querySelector('[data-previous]');
    const next = toolbar.querySelector('[data-next]');
    const original = toolbar.querySelector('[data-original]');
    previous.hidden = next.hidden = links.length < 2;
    let index = 0;

    function show(position) {
      index = (position + links.length) % links.length;
      const link = links[index];
      const label = link.querySelector('img')?.alt || link.getAttribute('aria-label') || link.textContent.trim();
      title.textContent = label;
      image.alt = label;
      image.src = link.href;
      original.href = link.href;
      zoom.reset();
    }

    previous.addEventListener('click', () => show(index - 1));
    next.addEventListener('click', () => show(index + 1));
    viewer.addEventListener('keydown', event => {
      if (zoom.isZoomed() || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || links.length < 2) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      show(index + (event.key === 'ArrowLeft' ? -1 : 1));
    });

    function bindLink(link, position) {
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        show(position);
        open(viewer, link);
      });
    }

    links.forEach(bindLink);
    for (const link of document.querySelectorAll('a[data-enlarge-alias]')) {
      const position = links.findIndex(entry => entry.href === link.href);
      if (position >= 0) bindLink(link, position);
    }
  }

  for (const dialog of document.querySelectorAll('dialog')) addMainLink(dialog);
  bindGallery([...document.querySelectorAll('a[href][data-enlarge], a[href][target="_blank"]:has(> img)')]
    .filter(link => /\.(?:webp|jpe?g|png)$/i.test(new URL(link.href).pathname) && new URL(link.href).origin === location.origin));
  window.portfolioViewers = { open, close, zoomControl, imageZoom };
})();
