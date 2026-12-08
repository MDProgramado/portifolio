import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { core } from '../three/state.js';
import { rise } from './scroll.js';
import { EASE } from './tokens.js';

const section = document.querySelector('#como');
const layers = [...section.querySelectorAll('.layer')];
const chapters = [...section.querySelectorAll('.chapter')];
const steps = [...section.querySelectorAll('.steps button')];
const N = chapters.length;

function light(i) {
  core.chapter = i;
  layers.forEach((l, k) => l.classList.toggle('is-on', k === i));
  chapters.forEach((c, k) => c.classList.toggle('is-on', k === i));
  steps.forEach((s, k) => (k === i ? s.setAttribute('aria-current', 'step') : s.removeAttribute('aria-current')));
}

function reset() {
  section.classList.remove('is-pinned');
  light(0);
}

// Desktop: seção fixa, uma timeline de 5 tempos presa ao scroll.
export function chaptersPinned({ signal }) {
  section.classList.add('is-pinned');
  let active = -1;
  const update = (i) => { if (i !== active) light((active = i)); };

  gsap.set(chapters.slice(1), { opacity: 0, y: 32 });
  // montado: cada placa encosta na de baixo
  gsap.set(layers, { y: (i) => i * 76 });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.build__pin', start: 'top top', end: () => `+=${innerHeight * 0.8 * N}`,
      pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
    },
    onUpdate: () => update(Math.min(N - 1, Math.floor(tl.time() + 0.05))),
  });
  tl.to(layers, { y: 0, duration: 0.6, ease: EASE.out }, 0.1)
    .fromTo(core, { explode: 0 }, { explode: 1, duration: 0.6, ease: EASE.both }, 0);
  chapters.forEach((chapter, i) => {
    tl.fromTo(steps[i].querySelector('i'), { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'none' }, i);
    if (i === 0) return;
    tl.to(chapters[i - 1], { opacity: 0, y: -32, duration: 0.14, ease: EASE.in }, i - 0.14)
      .to(chapter, { opacity: 1, y: 0, duration: 0.2, ease: EASE.out }, i);
  });
  update(0);

  const goTo = (i) => {
    const st = tl.scrollTrigger;
    gsap.to(window, { scrollTo: { y: st.start + (st.end - st.start) * ((i + 0.5) / N), autoKill: true }, duration: 0.8, ease: EASE.both, overwrite: true });
  };
  steps.forEach((s, i) => s.addEventListener('click', () => goTo(i), { signal }));
  // Tab até o link de um capítulo apagado leva a página até ele
  chapters.forEach((c, i) => c.addEventListener('focusin', () => { if (i !== active) goTo(i); }, { signal }));

  return reset;
}

// Celular e janela baixa: fluxo normal, cada bloco sobe ao entrar. Onde a
// ilustração fica ao lado do texto, ela acende a camada lida.
export function chaptersStacked({ signal }) {
  chapters.forEach((chapter, i) => {
    rise(chapter.children, chapter, signal);
    ScrollTrigger.create({ trigger: chapter, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => s.isActive && light(i) });
  });
  return reset;
}
