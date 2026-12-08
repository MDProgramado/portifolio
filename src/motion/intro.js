import { gsap } from 'gsap';
import { core, glOn } from '../three/state.js';
import { DUR, EASE, STAGGER } from './tokens.js';
import { revealLines } from './text.js';

const root = document.documentElement;
let played = false;

// O CSS segura o hero escondido por no máximo 1,2 s. Se o JS chegar depois
// disso o texto já foi lido, e a entrada não acontece.
export async function playIntro() {
  if (played) return;
  played = true;
  const h1 = document.querySelector('.hero h1');
  await Promise.race([
    document.fonts.load('500 1em "Reddit Sans Variable"'),
    new Promise((r) => setTimeout(r, 400)),
  ]);
  const late = getComputedStyle(h1).visibility !== 'hidden';
  root.classList.add('intro-done');
  if (late || !root.classList.contains('anim') || window.scrollY > 200) return;

  const rise = { y: 20, autoAlpha: 0, duration: DUR.base, ease: EASE.out, clearProps: 'all' };
  const tl = gsap.timeline()
    .add(revealLines(h1, { keep: true }), 0)
    .from('.hero__who', rise, 0.15)
    .from('.hero__lead', rise, 0.2)
    .from(['.pill', '.hero__cta'], { ...rise, stagger: STAGGER.base }, 0.35);
  if (glOn() && core.desktop) return; // o núcleo em 3D tem a própria entrada
  // o desenho monta de fora para dentro
  tl
    .from('.core > .hx', {
      scale: 0.6, autoAlpha: 0, transformOrigin: '50% 50%',
      duration: DUR.slow, ease: EASE.hero, stagger: 0.14, clearProps: 'all',
    }, 0.1)
    .from('.core .hx-port', { autoAlpha: 0, y: 10, duration: DUR.base, stagger: STAGGER.base, clearProps: 'all' }, 0.7)
    .from('.core .hx-link, .core .hx-packet', { autoAlpha: 0, duration: DUR.base, clearProps: 'all' }, 0.9);
}

export function skipIntro() {
  played = true;
  root.classList.add('intro-done');
}
