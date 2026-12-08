import { setGl } from '../three/state.js';

// Animações ligadas = classe "anim" no <html>. O script do <head> decide antes
// do primeiro paint; daqui em diante este módulo é o dono da classe.
const KEY = 'motion';
const root = document.documentElement;
let choice = null;
try { choice = localStorage.getItem(KEY); } catch { /* armazenamento bloqueado */ }

export const motionOn = () => root.classList.contains('anim');

export function applyPreference(systemReduces) {
  const on = choice ? choice === 'full' : !systemReduces;
  root.classList.toggle('anim', on);
  setGl(on);
  for (const b of document.querySelectorAll('[data-motion-toggle]')) b.setAttribute('aria-pressed', String(!on));
  return on;
}

export function initMotionToggle(refresh) {
  for (const button of document.querySelectorAll('[data-motion-toggle]')) {
    button.addEventListener('click', () => {
      choice = motionOn() ? 'reduce' : 'full';
      try { localStorage.setItem(KEY, choice); } catch { /* vale só nesta visita */ }
      // o pin dos capítulos muda a altura da página: mantém o botão onde estava
      const before = button.getBoundingClientRect().top;
      refresh();
      window.scrollBy({ top: button.getBoundingClientRect().top - before, behavior: 'instant' });
    });
  }
}
