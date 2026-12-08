// Menu mobile: <dialog> modal já prende o foco e fecha com Esc.
export function initMenu() {
  const menu = document.querySelector('#menu');
  const toggle = document.querySelector('.nav__toggle');

  toggle.addEventListener('click', () => {
    menu.showModal();
    toggle.setAttribute('aria-expanded', 'true');
  });
  menu.addEventListener('close', () => toggle.setAttribute('aria-expanded', 'false'));
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a[href^="#"], [data-close]')) menu.close();
  });
  matchMedia('(min-width: 900px)').addEventListener('change', (e) => {
    if (e.matches) menu.close();
  });
}
