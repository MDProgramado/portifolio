import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { DUR, EASE, STAGGER } from './tokens.js';

// Revela por linhas e depois devolve o HTML original, para o texto voltar a
// quebrar sozinho. No hero isso só acontece quando a largura muda: devolver no
// fim repinta o H1 e o navegador o conta como um LCP mais tardio.
export function revealLines(el, { keep = false } = {}) {
  const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
  return gsap.from(split.lines, {
    yPercent: 110, duration: DUR.slow, ease: EASE.hero, stagger: STAGGER.lines,
    onComplete() {
      if (!keep) { split.revert(); return; }
      const width = window.innerWidth;
      window.addEventListener('resize', function undo() {
        if (window.innerWidth === width) return;
        split.revert();
        window.removeEventListener('resize', undo);
      });
    },
  });
}

export function revealChars(el) {
  const split = SplitText.create(el, { type: 'words,chars', mask: 'words', wordsClass: 'split-line' });
  return gsap.from(split.chars, {
    yPercent: 110, duration: DUR.slow, ease: EASE.hero, stagger: 0.025,
    onComplete: () => split.revert(),
  });
}
