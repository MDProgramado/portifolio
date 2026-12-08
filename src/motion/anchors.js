import { gsap } from 'gsap';
import { EASE } from './tokens.js';
import { motionOn } from './preference.js';

// Links internos rolam com ScrollTo. Qualquer gesto da pessoa interrompe.
export function initAnchors() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || link.classList.contains('skip') || e.metaKey || e.ctrlKey || e.shiftKey || !motionOn()) return;
    const target = document.querySelector(link.hash);
    if (!target) return;
    e.preventDefault();
    const y = link.hash === '#topo' ? 0 : target.getBoundingClientRect().top + window.scrollY;
    const duration = gsap.utils.clamp(0.6, 1.2, Math.abs(y - window.scrollY) / 3500);
    gsap.to(window, {
      scrollTo: { y, autoKill: true }, duration, ease: EASE.both, overwrite: true,
      onComplete() {
        history.pushState(null, '', link.hash);
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      },
    });
  });
}
