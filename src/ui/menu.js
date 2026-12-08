import { gsap } from 'gsap';
import { motionOn } from '../motion/preference.js';

// Menu mobile: <dialog> modal já prende o foco e fecha com Esc.
export function initMenu() {
  const menu = document.querySelector('#menu');
  const toggle = document.querySelector('.nav__toggle');

  toggle.addEventListener('click', () => {
    menu.showModal();
    toggle.setAttribute('aria-expanded', 'true');
    if (motionOn()) {
      gsap.fromTo(menu, { opacity: 0 }, { opacity: 1, duration: 0.2, clearProps: 'opacity' });
      gsap.fromTo(menu.querySelectorAll('.menu__links a'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.04, clearProps: 'opacity,transform' });
    }
  });
  menu.addEventListener('close', () => toggle.setAttribute('aria-expanded', 'false'));
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a[href^="#"], [data-close]')) menu.close();
  });
  matchMedia('(min-width: 900px)').addEventListener('change', (e) => {
    if (e.matches) menu.close();
  });
}
