const portraitEmoji = document.querySelector('.cv-contact-emoji');

if (portraitEmoji) {
  const face = portraitEmoji.querySelector('span');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reaction;

  const laugh = (iterations = 1) => {
    reaction?.cancel();
    if (reduceMotion.matches) {
      reaction = face.animate(
        [{ filter: 'brightness(1)' }, { filter: 'brightness(1.3)' }, { filter: 'brightness(1)' }],
        { duration: 350 }
      );
      return;
    }

    reaction = face.animate([
      { offset: 0, transform: 'translateY(0) rotate(-9deg)' },
      { offset: .1, transform: 'translateY(0) rotate(-9deg) scale(1.12, .84)' },
      { offset: .28, transform: 'translateY(-65%) rotate(115deg)' },
      { offset: .44, transform: 'translateY(-49%) rotate(265deg)' },
      { offset: .58, transform: 'translateY(0) rotate(351deg) scale(1.08, .88)' },
      { offset: .68, transform: 'translateY(-22%) rotate(374deg)' },
      { offset: .79, transform: 'translateY(0) rotate(341deg) scale(1.08)' },
      { offset: .89, transform: 'translateY(-10%) rotate(365deg)' },
      { offset: 1, transform: 'translateY(0) rotate(351deg)' },
    ], { duration: 1050, iterations, easing: 'ease-in-out' });
  };

  const portrait = portraitEmoji.closest('.cv-contact');
  portraitEmoji.addEventListener('click', () => {
    const looping = portrait.dataset.stage === 'laugh';
    laugh(looping ? Infinity : 1);
    if (looping && portrait.querySelector('.cv-contact-motion').ariaPressed === 'true') {
      reaction.pause();
    }
  });

  if ('IntersectionObserver' in window) {
    const pauseButton = portrait.querySelector('.cv-contact-motion');
    const pen = portrait.querySelector('.cv-contact-pen');
    const eraser = portrait.querySelector('.cv-contact-eraser');
    const image = portrait.querySelector('img');

    const measure = selector => [...portrait.querySelectorAll(selector)].map(path => {
      const length = path.getTotalLength();
      return { path, length };
    });
    const word = measure('.cv-contact-word path');
    const sketch = measure('.cv-contact-sketch path');
    const allStrokes = [...word, ...sketch];

    const trace = (strokes, stage, tool, speed, reverse = false) => strokes.map(line => ({
      stage,
      duration: 80 + line.length * speed,
      render(progress) {
        const fraction = reverse ? 1 - progress : progress;
        const distance = fraction * line.length;
        const point = line.path.getPointAtLength(distance);
        tool.setAttribute('transform', `translate(${point.x} ${point.y})`);
        line.path.style.strokeDashoffset = fraction === 0 ? line.length + 1 : line.length - distance;
      },
    }));

    const timeline = [
      { stage: 'clear', duration: 550 },
      ...trace(word, 'write', pen, 1.05),
      { stage: 'read', duration: 1400 },
      ...trace([...word].reverse(), 'erase', eraser, .38, true),
      { stage: 'clear', duration: 240 },
      ...trace(sketch, 'sketch', pen, 1.55),
      { stage: 'laugh', duration: 4200 },
    ];

    let segmentIndex = 0;
    let elapsed = 0;
    let previousFrame;
    let frame;
    let inView = false;
    let ready = false;
    let paused = false;

    function reset() {
      reaction?.cancel();
      segmentIndex = 0;
      elapsed = 0;
      portrait.dataset.stage = 'clear';
      for (const { path, length } of allStrokes) {
        path.style.strokeDasharray = `${length} ${length + 2}`;
        path.style.strokeDashoffset = length + 1;
      }
    }

    function tick(now) {
      elapsed += Math.min(now - (previousFrame ?? now), 50);
      previousFrame = now;
      const segment = timeline[segmentIndex];
      if (portrait.dataset.stage !== segment.stage) {
        portrait.dataset.stage = segment.stage;
        if (segment.stage === 'laugh') {\n          face.textContent = '😈';\n          laugh(Infinity);\n        }
      }
      segment.render?.(Math.min(elapsed / segment.duration, 1));

      if (elapsed >= segment.duration) {
        elapsed -= segment.duration;
        segmentIndex += 1;
        if (segmentIndex === timeline.length) reset();
      }
      frame = requestAnimationFrame(tick);
    }

    function updatePlayback() {
      const playing = ready && inView && !document.hidden && !paused && !reduceMotion.matches;
      if (playing && frame === undefined) {
        previousFrame = undefined;
        frame = requestAnimationFrame(tick);
        if (reaction?.playState === 'paused') reaction.play();
      } else if (!playing && frame !== undefined) {
        cancelAnimationFrame(frame);
        frame = undefined;
        if (reaction?.playState === 'running') reaction.pause();
      }
    }

    function applyMotionPreference() {
      pauseButton.hidden = reduceMotion.matches;
      if (reduceMotion.matches) {
        updatePlayback();
        reaction?.cancel();
        delete portrait.dataset.stage;
        for (const { path } of allStrokes) {
          path.style.removeProperty('stroke-dasharray');
          path.style.removeProperty('stroke-dashoffset');
        }
      } else {
        reset();
        updatePlayback();
      }
    }

    pauseButton.addEventListener('click', () => {
      paused = !paused;
      pauseButton.setAttribute('aria-pressed', String(paused));
      updatePlayback();
    });

    new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .55;
      updatePlayback();
    }, { threshold: .55 }).observe(portrait);

    document.addEventListener('visibilitychange', updatePlayback);
    reduceMotion.addEventListener('change', applyMotionPreference);
    applyMotionPreference();
    image.decode().catch(() => {}).then(() => {
      ready = true;
      updatePlayback();
    });
  }
}
