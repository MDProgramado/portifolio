import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motionOn } from '../motion/preference.js';
import { t } from '../i18n/lang.js';
import { EASE } from '../motion/tokens.js';

export function initFilter() {
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('[data-stack]')];
  const status = document.querySelector('#filter-status');
  let running;

  function apply(filter) {
    for (const card of cards) card.hidden = filter !== 'todos' && card.dataset.stack !== filter;
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const { filter } = button.dataset;
      for (const b of buttons) b.setAttribute('aria-pressed', String(b === button));

      if (motionOn()) {
        running?.progress(1);
        gsap.killTweensOf(cards);
        for (const card of cards) card.classList.remove('pre');
        gsap.set(cards, { clearProps: 'opacity,transform' });
        const state = Flip.getState(cards);
        apply(filter);
        running = Flip.from(state, {
          duration: 0.45, ease: EASE.both, absoluteOnLeave: true,
          onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.3, delay: 0.1, clearProps: 'opacity,transform' }),
          onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.96, duration: 0.2, ease: EASE.in }),
          onComplete: () => {
            gsap.set(cards, { clearProps: 'all' });
            apply(filter);
            ScrollTrigger.refresh();
          },
        });
      } else apply(filter);

      const shown = cards.filter((c) => filter === 'todos' || c.dataset.stack === filter).length;
      status.textContent = `${shown} ${shown === 1 ? t('projeto', 'project') : t('projetos', 'projects')}`;
    });
  }
}
