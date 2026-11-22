(() => {
  const controls = document.querySelector('[data-plan-controls]');
  const map = document.querySelector('[data-site-plan]');
  const viewport = map.closest('.plan-viewport');
  const image = map.querySelector('img');
  const pins = Array.from(map.querySelectorAll('.site-plan-pin'));
  const viewButtons = Array.from(controls.querySelectorAll('[data-plan-view]'));
  const zoomButtons = Array.from(controls.querySelectorAll('[data-plan-zoom]'));
  const privateLabel = map.querySelector('.plan-private-label');
  const views = {
    '2d': { file: 'masterplan.webp', width: 1920, height: 1488, alt: '2D masterplan of Netherhouse Mews' },
    '3d': { file: 'masterplan-3d.jpg', width: 2048, height: 1152, alt: 'Aerial visualisation of the four plots at Netherhouse Mews' },
  };
  const levels = [1, 1.35, 1.8, 2.4];
  let level = 0;

  function setZoom(nextLevel) {
    const centreX = (viewport.scrollLeft + viewport.clientWidth / 2) / map.offsetWidth;
    const centreY = (viewport.scrollTop + viewport.clientHeight / 2) / map.offsetHeight;
    level = nextLevel;
    map.style.width = (levels[level] * 100) + '%';
    viewport.classList.toggle('is-zoomed', level > 0);
    viewport.scrollLeft = centreX * map.offsetWidth - viewport.clientWidth / 2;
    viewport.scrollTop = centreY * map.offsetHeight - viewport.clientHeight / 2;
    zoomButtons[0].disabled = level === 0;
    zoomButtons[1].textContent = Math.round(levels[level] * 100) + '%';
    zoomButtons[2].disabled = level === levels.length - 1;
  }

  function showView(view) {
    const next = views[view];
    const aerial = view === '3d';
    image.width = next.width;
    image.height = next.height;
    image.alt = next.alt;
    image.src = './site-plan/' + next.file;
    map.classList.toggle('is-aerial', aerial);
    privateLabel.style.left = aerial ? '12%' : '12.5%';
    privateLabel.style.top = aerial ? '55%' : '52%';
    window.portfolioPlots.forEach((plot, index) => {
      pins[index].style.left = aerial ? plot.aerialX : plot.px;
      pins[index].style.top = aerial ? plot.aerialY : plot.py;
    });
    for (const button of viewButtons) button.setAttribute('aria-pressed', String(button.dataset.planView === view));
    setZoom(0);
  }

  let drag;
  viewport.addEventListener('pointerdown', event => {
    if (level === 0 || event.button !== 0 || event.pointerType !== 'mouse' || event.target.closest('button')) return;
    drag = { x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
    viewport.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener('pointermove', event => {
    if (!drag) return;
    viewport.scrollLeft = drag.left + drag.x - event.clientX;
    viewport.scrollTop = drag.top + drag.y - event.clientY;
  });
  viewport.addEventListener('lostpointercapture', () => { drag = null; });

  for (const button of viewButtons) button.addEventListener('click', () => showView(button.dataset.planView));
  zoomButtons[0].addEventListener('click', () => setZoom(level - 1));
  zoomButtons[1].addEventListener('click', () => setZoom(0));
  zoomButtons[2].addEventListener('click', () => setZoom(level + 1));
  image.draggable = false;
  controls.hidden = false;
  showView('2d');
})();
