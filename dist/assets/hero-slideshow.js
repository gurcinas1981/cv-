(() => {
  const gallery = document.querySelector('.intro-art');
  if (!gallery) return;

  const slides = [...gallery.querySelectorAll('.hero-slide')];
  const controls = gallery.querySelector('.hero-slide-controls');
  const playback = controls.querySelector('[data-slide-action="playback"]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 5500;

  let current = 0;
  let requested = 0;
  let timer;
  let inView = false;
  let playing = !reducedMotion.matches;
  let hovering = false;

  function prepare(index) {
    const slide = slides[index];
    if (slide.dataset.src) {
      slide.srcset = slide.dataset.srcset;
      slide.src = slide.dataset.src;
      delete slide.dataset.srcset;
      delete slide.dataset.src;
    }
    return slide.decode();
  }

  function updateTimer() {
    clearTimeout(timer);
    if (playing && inView && !hovering && !document.hidden) {
      prepare((current + 1) % slides.length).catch(() => {});
      timer = setTimeout(() => show(current + 1), interval);
    }
  }

  function setPlaying(value) {
    playing = value;
    playback.textContent = playing ? 'Pause' : 'Play';
    updateTimer();
  }

  async function show(index) {
    clearTimeout(timer);
    const target = (index + slides.length) % slides.length;
    const request = ++requested;
    try {
      await prepare(target);
    } catch {
      if (request === requested) setPlaying(false);
      return;
    }
    if (request !== requested) return;

    slides[current].classList.remove('is-active');
    slides[current].setAttribute('aria-hidden', 'true');
    current = target;
    slides[current].classList.add('is-active');
    slides[current].removeAttribute('aria-hidden');
    updateTimer();
  }

  controls.addEventListener('click', event => {
    const action = event.target.closest('button')?.dataset.slideAction;
    if (action === 'playback') {
      setPlaying(!playing);
    } else if (action) {
      setPlaying(false);
      show(current + (action === 'next' ? 1 : -1));
    }
  });

  gallery.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovering = true;
    updateTimer();
  });
  gallery.addEventListener('pointerleave', () => {
    hovering = false;
    updateTimer();
  });
  document.addEventListener('visibilitychange', updateTimer);
  reducedMotion.addEventListener('change', event => setPlaying(!event.matches));

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateTimer();
    }).observe(gallery);
  } else {
    inView = true;
  }
  controls.hidden = false;
  setPlaying(playing);
})();
