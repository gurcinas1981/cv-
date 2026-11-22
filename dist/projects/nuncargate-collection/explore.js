function setupTabs(group, onSelect = () => {}) {
  const list = group.querySelector(':scope > [data-tab-list]');
  const buttons = [...list.querySelectorAll('[data-tab]')];

  function select(button, focus = false) {
    for (const candidate of buttons) {
      const selected = candidate === button;
      candidate.setAttribute('aria-selected', String(selected));
      candidate.tabIndex = selected ? 0 : -1;
      document.getElementById(candidate.dataset.tab).hidden = !selected;
    }
    if (focus) button.focus();
    onSelect(button.dataset.tab);
  }

  list.setAttribute('role', 'tablist');
  for (const button of buttons) {
    const panel = document.getElementById(button.dataset.tab);
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', button.id);
    button.addEventListener('click', () => select(button));
    button.addEventListener('keydown', event => {
      const index = buttons.indexOf(button);
      const last = buttons.length - 1;
      const next = {
        ArrowLeft: (index + last) % buttons.length,
        ArrowRight: (index + 1) % buttons.length,
        Home: 0,
        End: last,
      }[event.key];
      if (!Number.isInteger(next)) return;
      event.preventDefault();
      select(buttons[next], true);
    });
  }
  select(buttons[0]);
  list.hidden = false;
  return id => select(buttons.find(button => button.dataset.tab === id), true);
}

const pins = [...document.querySelectorAll('[data-select-plot]')];
const selectPlot = setupTabs(document.getElementById('house-types'), id => {
  for (const pin of pins) pin.setAttribute('aria-pressed', String(pin.dataset.selectPlot === id));
});
for (const group of document.querySelectorAll('.nuncargate-drawings')) setupTabs(group);
for (const pin of pins) {
  pin.hidden = false;
  pin.addEventListener('click', () => selectPlot(pin.dataset.selectPlot));
}
