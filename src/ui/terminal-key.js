// Ctrl+K (ou ⌘K) abre o terminal, que só é baixado na primeira vez.
export function initTerminal() {
  const toggle = () => import('./terminal.js').then((terminal) => terminal.toggle(), () => {});

  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'k' || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!e.repeat) toggle();
  });
  for (const button of document.querySelectorAll('[data-terminal]')) button.addEventListener('click', toggle);
}
