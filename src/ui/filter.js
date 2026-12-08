export function initFilter() {
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('[data-stack]')];
  const status = document.querySelector('#filter-status');

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const { filter } = button.dataset;
      for (const b of buttons) b.setAttribute('aria-pressed', String(b === button));
      for (const card of cards) card.hidden = filter !== 'todos' && card.dataset.stack !== filter;
      const shown = cards.filter((c) => !c.hidden).length;
      status.textContent = `${shown} ${shown === 1 ? 'projeto' : 'projetos'}`;
    });
  }
}
