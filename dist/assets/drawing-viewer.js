(() => {
  const viewer = document.querySelector(".drawing-viewer");
  if (typeof viewer?.showModal !== "function") return;

  const title = viewer.querySelector("#drawing-title");
  const viewport = viewer.querySelector(".drawing-viewport");
  const image = viewport.querySelector("img");
  const zoom = viewer.querySelector("[data-zoom]");
  const openPdf = viewer.querySelector("[data-open-pdf]");
  const downloadPdf = viewer.querySelector("[data-download-pdf]");
  const previous = viewer.querySelector("[data-previous]");
  const next = viewer.querySelector("[data-next]");
  const position = viewer.querySelector("[data-drawing-position]");
  const cards = Array.from(document.querySelectorAll(".drawing-card"));
  let activeIndex;

  const magnifier = window.portfolioViewers.imageZoom(viewport, (scale, visible, loaded) => {
    zoom.disabled = !visible || !loaded;
    zoom.setAttribute("aria-pressed", String(scale > 1));
    zoom.textContent = scale > 1 ? "Zoom out" : "Zoom in";
  });

  function showDrawing(index) {
    const card = cards[index];
    if (!card) return;

    activeIndex = index;
    title.textContent = card.querySelector(".drawing-label strong").textContent;
    image.alt = title.textContent;
    image.src = card.querySelector("img").src;
    openPdf.href = card.href;
    downloadPdf.href = card.href;
    position.textContent = `${index + 1} of ${cards.length}`;
    previous.disabled = index === 0;
    next.disabled = index === cards.length - 1;
    magnifier.reset();
  }

  cards.forEach((card, index) => {
    card.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      showDrawing(index);
      window.portfolioViewers.open(viewer, card);
      event.preventDefault();
    });
  });

  previous.addEventListener("click", () => showDrawing(activeIndex - 1));
  next.addEventListener("click", () => showDrawing(activeIndex + 1));
  zoom.addEventListener("click", () => magnifier.setScale(magnifier.isZoomed() ? 1 : 2.25));
  viewer.addEventListener("keydown", (event) => {
    if (magnifier.isZoomed() || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (!step) return;
    event.preventDefault();
    showDrawing(activeIndex + step);
  });
})();
