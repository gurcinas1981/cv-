const boardViewer = document.querySelector('.board-viewer');
const boardLinks = [...document.querySelectorAll('.portfolio-board a')];

if (typeof boardViewer.showModal === 'function') {
  const title = boardViewer.querySelector('#board-title');
  const image = boardViewer.querySelector('img');
  const summaryButton = boardViewer.querySelector('[data-project-summary]');
  let currentIndex = 0;
  const zoom = window.portfolioViewers.zoomControl(
    boardViewer.querySelector('.board-viewer-media'), boardViewer.querySelector('.board-viewer-controls'),
  );
  let summaryHeading;

  function showBoard(index) {
    currentIndex = (index + boardLinks.length) % boardLinks.length;
    const link = boardLinks[currentIndex];
    const entry = link.closest('.portfolio-entry');
    summaryHeading = entry.querySelector('.project-summary h2');
    summaryButton.hidden = !summaryHeading;
    title.textContent = summaryHeading?.textContent ?? entry.getAttribute('aria-label');
    image.alt = link.querySelector('img').alt;
    image.src = link.href;
    zoom.reset();
  }

  boardLinks.forEach((link, index) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showBoard(index);
      window.portfolioViewers.open(boardViewer, link);
    });
  });

  boardViewer.querySelector('[data-previous]').addEventListener('click', () => showBoard(currentIndex - 1));
  boardViewer.querySelector('[data-next]').addEventListener('click', () => showBoard(currentIndex + 1));
  summaryButton.addEventListener('click', () => {
    window.portfolioViewers.close(boardViewer, false);
    summaryHeading.focus({ preventScroll: true });
    summaryHeading.scrollIntoView();
  });
  boardViewer.addEventListener('keydown', (event) => {
    if (zoom.isZoomed() || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'ArrowLeft') showBoard(currentIndex - 1);
    else if (event.key === 'ArrowRight') showBoard(currentIndex + 1);
    else return;
    event.preventDefault();
  });
}
