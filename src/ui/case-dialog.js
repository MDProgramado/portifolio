import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { motionOn } from '../motion/preference.js';
import { EASE } from '../motion/tokens.js';

// O painel cresce a partir da ilustração do case.
function grow(dialog, origin) {
  const body = dialog.children;
  gsap.killTweensOf([dialog, ...body]);
  gsap.set([dialog, ...body], { clearProps: 'all' });
  dialog.classList.remove('is-closing');
  dialog.dataset.flipId = origin.dataset.flipId = 'case';
  const state = Flip.getState(origin);
  dialog.showModal();
  Flip.from(state, { targets: dialog, scale: true, duration: 0.5, ease: 'expo.out', clearProps: 'all' });
  gsap.fromTo(dialog, { opacity: 0 }, { opacity: 1, duration: 0.2 });
  gsap.fromTo(body, { opacity: 0 }, { opacity: 1, duration: 0.3, delay: 0.18, clearProps: 'opacity' });
  delete dialog.dataset.flipId;
  delete origin.dataset.flipId;
}

function shrink(dialog) {
  if (!motionOn()) { dialog.close(); return; }
  dialog.classList.add('is-closing');
  gsap.to(dialog, {
    opacity: 0, y: 16, duration: 0.2, ease: EASE.in, overwrite: true,
    onComplete() {
      dialog.close();
      dialog.classList.remove('is-closing');
      gsap.set([dialog, ...dialog.children], { clearProps: 'all' });
    },
  });
}

// O <dialog> devolve o foco ao botão ao fechar.
export function initCaseDialogs() {
  for (const opener of document.querySelectorAll('[data-dialog]')) {
    const dialog = document.getElementById(opener.dataset.dialog);
    const origin = opener.closest('.case').querySelector('.case__visual');
    opener.addEventListener('click', () => {
      if (motionOn()) grow(dialog, origin);
      else dialog.showModal();
      dialog.scrollTop = 0;
    });
    dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      shrink(dialog);
    });
    dialog.addEventListener('click', (e) => {
      // o clique no fundo chega com o próprio dialog como alvo
      if (e.target === dialog || e.target.closest('[data-close]')) shrink(dialog);
    });
  }
}
