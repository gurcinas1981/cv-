(() => {
  const gallery = document.querySelector('.intro-art');
  if (!gallery) return;

  const slides = [...gallery.querySelectorAll('.hero-slide')];
  const controls = gallery.querySelector('.hero-slide-controls');
  let current = 0;
  let requested = 0;

  function prepare(slide) {
    if (slide.dataset.src) {
      slide.srcset = slide.dataset.srcset;
      slide.src = slide.dataset.src;
      delete slide.dataset.srcset;
      delete slide.dataset.src;
    }
    return slide.decode();
  }

  controls.addEventListener('click', async event => {
    const action = event.target.closest('button')?.dataset.slideAction;
    const step = { previous: -1, next: 1 }[action];
    if (!step) return;

    const request = ++requested;
    const target = (current + step + slides.length) % slides.length;
    try {
      await prepare(slides[target]);
    } catch {
      return;
    }
    if (request !== requested) return;

    slides[current].classList.remove('is-active');
    slides[current].setAttribute('aria-hidden', 'true');
    current = target;
    slides[current].classList.add('is-active');
    slides[current].removeAttribute('aria-hidden');
  });

  controls.hidden = false;
})();
