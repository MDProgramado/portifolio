import { gsap } from 'gsap';
import { DUR, EASE, STAGGER } from './tokens.js';
import { revealChars, revealLines } from './text.js';
import { onSeen } from './seen.js';

const show = (els) => els.forEach((el) => el.classList.remove('pre'));

// Título: escondido até entrar na tela, depois sobe por linhas.
export function heading(el, signal, reveal = revealLines) {
  onSeen(el, { line: 85, signal }, (els) => { show(els); reveal(el); });
}

export const closing = (el, signal) => heading(el, signal, revealChars);

// Sobem em sequência, uma vez.
function riseNow(targets) {
  show(targets);
  gsap.from(targets, { y: 24, opacity: 0, duration: DUR.base, ease: EASE.out, stagger: STAGGER.base, clearProps: 'opacity,transform' });
}

// Os alvos sobem juntos quando o gatilho entra.
export function rise(targets, trigger, signal) {
  const list = [...targets];
  onSeen(trigger, { line: 78, signal, hide: list }, () => riseNow(list));
}

// Cada alvo sobe quando ele mesmo entra; os que entram juntos vão em sequência.
export function riseEach(targets, signal, line = 88) {
  onSeen([...targets], { line, signal }, riseNow);
}

// Moldura do case: deitada ao chegar, de pé quando o case está no centro.
export function standUp(stage, trigger) {
  gsap.fromTo(stage, { rotationX: 14, y: 48 }, {
    rotationX: 0, y: 0, ease: 'none',
    scrollTrigger: { trigger, start: 'top 95%', end: 'center 60%', scrub: 0.6 },
  });
}

// Linha do tempo: a linha cresce com o scroll e os itens sobem ao entrar.
export function timeline(list, signal) {
  gsap.fromTo(list.querySelector('.line__ink'), { scaleY: 0 }, {
    scaleY: 1, ease: 'none',
    scrollTrigger: { trigger: list, start: 'top 70%', end: 'bottom 65%', scrub: 0.6 },
  });
  riseEach(list.querySelectorAll(':scope > li:not(.line__ink)'), signal, 78);
}
