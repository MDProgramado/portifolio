import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DUR, EASE, STAGGER } from './tokens.js';
import { revealChars, revealLines } from './text.js';

// Título: escondido até entrar na tela, depois sobe por linhas.
export function heading(el, reveal = revealLines) {
  gsap.set(el, { opacity: 0 });
  ScrollTrigger.create({
    trigger: el, start: 'top 85%', once: true,
    onEnter: () => { gsap.set(el, { opacity: 1 }); reveal(el); },
  });
}

export const closing = (el) => heading(el, revealChars);

// Bloco cujos filhos sobem em sequência, uma vez.
export function rise(targets, trigger) {
  gsap.from(targets, {
    y: 24, opacity: 0, duration: DUR.base, ease: EASE.out, stagger: STAGGER.base, clearProps: 'opacity,transform',
    scrollTrigger: { trigger, start: 'top 78%', once: true },
  });
}

// Moldura do case: deitada ao chegar, de pé quando o case está no centro.
export function standUp(stage, trigger) {
  gsap.fromTo(stage, { rotationX: 14, y: 48 }, {
    rotationX: 0, y: 0, ease: 'none',
    scrollTrigger: { trigger, start: 'top 95%', end: 'center 60%', scrub: 0.6 },
  });
}

// Linha do tempo: a linha cresce com o scroll e cada ponto acende ao ser alcançado.
export function timeline(list) {
  gsap.fromTo(list.querySelector('.line__ink'), { scaleY: 0 }, {
    scaleY: 1, ease: 'none',
    scrollTrigger: { trigger: list, start: 'top 70%', end: 'bottom 65%', scrub: 0.6 },
  });
  for (const item of list.children) {
    if (item.classList.contains('line__ink')) continue;
    rise(item, item);
  }
}
