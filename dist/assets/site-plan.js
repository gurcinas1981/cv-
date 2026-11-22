(() => {
  const map = document.querySelector('[data-site-plan]');
  const dialog = document.querySelector('[data-plot-dialog]');
  const plots = window.portfolioPlots || window.stoneleighPlots;
  if (!map || !dialog || !plots) return;

  const number = dialog.querySelector('[data-plot-number]');
  const title = dialog.querySelector('[data-plot-title]');
  const facts = dialog.querySelector('[data-plot-facts]');
  const description = dialog.querySelector('[data-plot-description]');
  const media = dialog.querySelector('[data-plot-media]');
  const walkthrough = dialog.querySelector('[data-plot-walkthrough]');
  const houseTypeData = window.portfolioHouseTypes || window.stoneleighHouseTypes;
  const squareFeet = new Intl.NumberFormat('en-GB');

  function make(tag, text) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    return element;
  }

  const drawings = dialog.querySelector('[data-plot-drawings]');
  const switcher = dialog.querySelector('[data-plot-switcher]');
  const enquiry = dialog.querySelector('[data-plot-enquiry]');
  const inlinePlayer = dialog.querySelector('[data-inline-player]');
  const expandVideo = dialog.querySelector('[data-expand-video]');
  const viewer = document.querySelector('[data-plot-viewer]');
  const viewerTitle = viewer.querySelector('h3');
  const viewerMedia = viewer.querySelector('[data-viewer-media]');
  const viewerNav = viewer.querySelector('[data-viewer-nav]');
  const viewerCounter = viewer.querySelector('[data-viewer-counter]');
  const zoomToolbar = make('div');
  zoomToolbar.className = 'portfolio-viewer-actions';
  viewer.querySelector('.media-viewer-tools').prepend(zoomToolbar);
  const zoom = window.portfolioViewers.zoomControl(viewerMedia, zoomToolbar);
  const previousPlot = dialog.querySelector('[data-plot-previous]');
  const nextPlot = dialog.querySelector('[data-plot-next]');
  let gallery = [];
  let galleryIndex = 0;
  let activeGroup = [];
  let activePlotIndex = 0;
  let currentItem;
  let expandedVideo;

  function imageFor(label, file, context) {
    const image = make('img');
    image.src = './site-plan/' + file;
    image.alt = label + ' — ' + context;
    return image;
  }

  function renderViewer() {
    const entry = gallery[galleryIndex];
    viewerTitle.textContent = entry.label;
    viewerMedia.replaceChildren(entry.render());
    zoom.reset();
    if (viewerNav) {
      viewerNav.hidden = gallery.length < 2;
      viewerCounter.textContent = (galleryIndex + 1) + ' / ' + gallery.length;
    }
  }

  function openViewer(entries, index, trigger) {
    gallery = entries;
    galleryIndex = index;
    renderViewer();
    window.portfolioViewers.open(viewer, trigger);
  }

  function stepGallery(direction) {
    if (gallery.length < 2) return;
    galleryIndex = (galleryIndex + direction + gallery.length) % gallery.length;
    renderViewer();
  }

  if (viewerNav) {
    viewerNav.querySelector('[data-viewer-prev]').addEventListener('click', () => stepGallery(-1));
    viewerNav.querySelector('[data-viewer-next]').addEventListener('click', () => stepGallery(1));
    viewer.addEventListener('keydown', event => {
      const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!direction || gallery.length < 2 || zoom.isZoomed() || event.target.closest('video, iframe')
          || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      stepGallery(direction);
    });
  }

  function imageEntry({ label, file }, context) {
    return { label: label + ' — ' + context, render: () => imageFor(label, file, context) };
  }

  function filmGallery(item) {
    return [
      imageEntry(item.media[0], item.name),
      { label: 'Rear film — ' + item.name, render: () => makePlayer(item, true) },
      ...item.media.slice(2).map(entry => imageEntry(entry, item.name)),
    ];
  }

  function mediaFigure({ label, file }, context, isDrawing, onExpand) {
    const figure = make('figure');
    const button = make('button');
    button.type = 'button';
    button.className = 'plot-image-button';
    button.setAttribute('aria-label', 'Expand ' + label.toLowerCase() + ' — ' + context);
    button.setAttribute('aria-haspopup', 'dialog');
    const image = imageFor(label, file, context);
    image.loading = 'lazy';
    const expand = make('span', 'Expand');
    expand.className = 'plot-expand';
    expand.setAttribute('aria-hidden', 'true');
    button.append(image, expand);
    if (isDrawing) {
      figure.append(make('figcaption', label), button);
    } else {
      const badge = make('span', label);
      badge.className = 'plot-media-label';
      badge.setAttribute('aria-hidden', 'true');
      button.append(badge);
      figure.append(button);
    }
    button.addEventListener('click', onExpand);
    return figure;
  }

  function makePlayer(item, fullScreen = false) {
    if (item.video) {
      const video = make('video');
      video.src = './site-plan/' + item.video;
      video.controls = true;
      video.playsInline = true;
      video.preload = 'none';
      video.autoplay = fullScreen;
      video.muted = true;
      video.setAttribute('aria-label', item.name + ' architectural film');
      return video;
    }
    const frame = make('iframe');
    frame.src = 'https://player.vimeo.com/video/' + item.vimeo + '?title=0&byline=0&portrait=0';
    if (fullScreen) frame.src += '&autoplay=1';
    frame.title = item.name + ' walkthrough';
    frame.allow = 'autoplay; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    if (!fullScreen) frame.loading = 'lazy';
    return frame;
  }

  function showDetails(item, index) {
    currentItem = item;
    activePlotIndex = index;
    previousPlot.disabled = index === 0;
    nextPlot.disabled = index === activeGroup.length - 1;
    number.textContent = item.context;
    title.textContent = item.panelTitle || item.name;
    description.textContent = item.desc || '';
    description.hidden = !item.desc;
    enquiry.hidden = !item.code;
    Array.from(switcher.children).forEach((button, buttonIndex) => {
      if (buttonIndex === index) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    facts.replaceChildren(...item.facts.map(([label, value]) => {
      const pair = make('div');
      pair.append(make('dt', label), make('dd', value));
      return pair;
    }));

    const visualFigures = [];
    const drawingFigures = [];
    const context = item.code ? item.name : 'Plot ' + item.id;
    const entries = item.media.map(entry => imageEntry(entry, context));
    for (const [mediaIndex, entry] of item.media.entries()) {
      const isDrawing = ['Floor plans', 'Elevations'].includes(entry.label);
      const figures = isDrawing ? drawingFigures : visualFigures;
      const onExpand = event => openViewer(entries, mediaIndex, event.currentTarget);
      figures.push(mediaFigure(entry, context, isDrawing, onExpand));
    }
    media.replaceChildren(...visualFigures);
    drawings.replaceChildren(...drawingFigures);

    const hasFilm = Boolean(item.video || item.vimeo);
    walkthrough.hidden = !hasFilm;
    walkthrough.querySelector('h4').textContent = item.video ? 'Architectural film' : 'Walkthrough';
    inlinePlayer.replaceChildren(...(hasFilm ? [makePlayer(item)] : []));
    dialog.scrollTop = 0;
  }

  function openGroup(items, index, label, trigger) {
    activeGroup = items;
    switcher.setAttribute('aria-label', 'Switch ' + label);
    switcher.replaceChildren(...items.map((item, itemIndex) => {
      const button = make('button', String(itemIndex + 1));
      button.type = 'button';
      button.setAttribute('aria-label', 'Show ' + label + ' ' + (itemIndex + 1) + ', ' + item.name);
      button.addEventListener('click', () => showDetails(item, itemIndex));
      return button;
    }));
    showDetails(items[index], index);
    window.portfolioViewers.open(dialog, trigger);
  }

  function stepPlot(direction) {
    const index = activePlotIndex + direction;
    if (activeGroup[index]) showDetails(activeGroup[index], index);
  }

  previousPlot.addEventListener('click', () => stepPlot(-1));
  nextPlot.addEventListener('click', () => stepPlot(1));

  expandVideo.setAttribute('aria-haspopup', 'dialog');
  expandVideo.addEventListener('click', () => {
    expandedVideo = currentItem;
    inlinePlayer.replaceChildren();
    if (viewerNav && currentItem.video) {
      openViewer(filmGallery(currentItem), 1, expandVideo);
    } else {
      const item = currentItem;
      openViewer([{ label: item.name + ' walkthrough', render: () => makePlayer(item, true) }], 0, expandVideo);
    }
  });

  viewer.addEventListener('close', () => {
    viewerMedia.replaceChildren();
    gallery = [];
    if (expandedVideo && dialog.open && currentItem === expandedVideo) {
      inlinePlayer.replaceChildren(makePlayer(expandedVideo));
    }
    expandedVideo = undefined;
  });
  dialog.addEventListener('close', () => inlinePlayer.replaceChildren());

  const plotDetails = plots.map(plot => ({
    ...plot,
    context: plot.panelTitle ? plot.name + ' · Plot ' + plot.id + ' of ' + plots.length : 'Plot ' + plot.id + ' of ' + plots.length,
    facts: plot.facts || [
      ['Bedrooms', String(plot.beds)],
      ['Gross internal area', plot.gia + ' m²'],
      ['Approximate floor area', squareFeet.format(Math.round(plot.gia * 10.764)) + ' sq ft'],
      ['Plot area', plot.plot],
    ],
  }));

  const plotPicker = document.querySelector('[data-plot-picker]');
  if (plotPicker) {
    for (const [index, plot] of plots.entries()) {
      const option = make('option', 'Plot ' + plot.id + ' — ' + plot.name);
      option.value = String(index);
      plotPicker.append(option);
    }
    plotPicker.closest('label').hidden = false;
    plotPicker.addEventListener('change', () => {
      if (plotPicker.value === '') return;
      const index = Number(plotPicker.value);
      plotPicker.value = '';
      openGroup(plotDetails, index, 'plot', plotPicker);
    });
  }

  for (const [index, plot] of plots.entries()) {
    const pin = make('button', String(plot.id));
    pin.type = 'button';
    pin.className = 'site-plan-pin';
    pin.style.left = plot.px;
    pin.style.top = plot.py;
    pin.setAttribute('aria-label', 'Plot ' + plot.id + ', ' + plot.name);
    pin.setAttribute('aria-haspopup', 'dialog');
    pin.addEventListener('click', () => openGroup(plotDetails, index, 'plot', pin));
    map.append(pin);
  }

  const houseTypes = document.querySelector('[data-house-types]');
  if (!houseTypes || !houseTypeData) return;

  const typeDetails = houseTypeData.map(type => ({
    ...type,
    context: type.code,
    facts: type.facts || [
      ['Bedrooms', type.beds.split(' ')[0]],
      ['Gross internal area', type.giaM2],
      ['Approximate floor area', type.sqft],
      ['Typical plot area', type.plotArea],
      ['Garage', type.garage],
    ],
  }));

  for (const [index, type] of typeDetails.entries()) {
    const card = make('button');
    card.type = 'button';
    card.className = 'house-type-card';
    card.setAttribute('aria-label', `View ${type.name} details, ${type.code}`);
    card.setAttribute('aria-haspopup', 'dialog');

    const image = make('img');
    image.className = 'house-type-image';
    image.srcset = './site-plan/' + type.media[0].file.replace('.webp', '-540.webp') + ' 540w, ./site-plan/' + type.media[0].file + ' ' + (type.imageWidth || 1500) + 'w';
    const desktopCardWidth = typeDetails.length === 2 ? '44vw' : typeDetails.length === 3 ? '30vw' : '24vw';
    image.sizes = '(max-width: 620px) 90vw, (max-width: 1050px) 44vw, ' + desktopCardWidth;
    image.src = `./site-plan/${type.media[0].file}`;
    image.alt = '';
    image.loading = 'lazy';

    const copy = make('span');
    copy.className = 'house-type-copy';
    const fields = [
      ['house-type-code', type.code],
      ['house-type-name', type.name],
      ['house-type-facts', type.summaryFacts || `${type.beds} · ${type.giaM2} / ${type.sqft}`],
      ['house-type-summary', type.desc],
      ['house-type-action', 'View details'],
    ];
    for (const [className, text] of fields) {
      const field = make(className === 'house-type-name' ? 'strong' : 'span', text);
      field.className = className;
      copy.append(field);
    }

    card.append(image, copy);
    card.addEventListener('click', () => openGroup(typeDetails, index, 'house type', card));
    if (viewerNav && type.video) {
      const entry = make('div');
      entry.className = 'house-type-entry';
      const play = make('button', 'Play rear film');
      play.type = 'button';
      play.className = 'house-type-film';
      play.setAttribute('aria-label', 'Play rear film — ' + type.name);
      play.setAttribute('aria-haspopup', 'dialog');
      play.addEventListener('click', () => openViewer(filmGallery(type), 1, play));
      entry.append(card, play);
      houseTypes.append(entry);
    } else {
      houseTypes.append(card);
    }
  }
})();
