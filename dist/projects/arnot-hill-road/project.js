window.portfolioProject = {
  number: "04",
  title: "Arnot Hill Road",
  hero: {
    image: "./hero-poster.webp",
    mobileImage: "./hero-poster-mobile.webp",
    video: "./hero-desktop.mp4",
    mobileVideo: "./hero-mobile.mp4",
    loop: true,
  },
};

const drawingTabs = document.querySelector(".arnot-drawing-tabs");
const tabs = Array.from(drawingTabs.querySelectorAll('[role="tab"]'));
const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));

function selectDrawing(index) {
  tabs.forEach((tab, position) => {
    const selected = position === index;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[position].hidden = !selected;
  });
}

tabs.forEach((tab, index) => {
  const panel = panels[index];
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", tab.id);

  tab.addEventListener("click", () => selectDrawing(index));
  tab.addEventListener("keydown", event => {
    let nextIndex;
    switch (event.key) {
      case "ArrowLeft": nextIndex = (index - 1 + tabs.length) % tabs.length; break;
      case "ArrowRight": nextIndex = (index + 1) % tabs.length; break;
      case "Home": nextIndex = 0; break;
      case "End": nextIndex = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    selectDrawing(nextIndex);
    tabs[nextIndex].focus();
  });
});

selectDrawing(0);
drawingTabs.hidden = false;
