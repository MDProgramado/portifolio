import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DUR, EASE, STAGGER } from './tokens.js';

// Um pacote é um traço curto que corre sobre uma cópia da linha.
function packets(svg, selector, delay = 0) {
  const copies = [...svg.querySelectorAll(selector)].map((path) => {
    const copy = path.cloneNode();
    copy.removeAttribute('marker-end');
    copy.setAttribute('class', 'packet');
    path.after(copy);
    return copy;
  });
  const tl = gsap.timeline({ delay, repeat: -1, repeatDelay: 0.6, paused: true });
  copies.forEach((p, i) => {
    tl.fromTo(p, { drawSVG: '0% 0%', opacity: 1 }, { drawSVG: '40% 62%', duration: 0.7, ease: 'power1.in' }, i * 0.28)
      .to(p, { drawSVG: '100% 100%', duration: 0.6, ease: 'power1.out' }, '>')
      .set(p, { opacity: 0 });
  });
  return { tl, remove: () => copies.forEach((c) => c.remove()) };
}

export function corePackets() {
  const svg = document.querySelector('.core');
  // espera o núcleo terminar de montar
  const { tl, remove } = packets(svg, '.hx-link', 2);
  ScrollTrigger.create({ trigger: svg, start: 'top bottom', end: 'bottom top', onToggle: (s) => tl.paused(!s.isActive) });
  return remove;
}

export function diagram(svg) {
  const edges = svg.querySelectorAll('.dg-edge');
  const { tl: loop, remove } = packets(svg, '.dg-edge');
  let drawn = false;
  let inView = false;
  const sync = () => loop.paused(!(drawn && inView));

  gsap.set(edges, { markerEnd: 'none' });
  gsap.timeline({
    scrollTrigger: { trigger: svg, start: 'top 75%', once: true },
    onComplete() { gsap.set(edges, { clearProps: 'markerEnd,strokeDasharray,strokeDashoffset' }); drawn = true; sync(); },
  })
    .from(svg.querySelectorAll('.dg-node'), { autoAlpha: 0, y: 10, duration: DUR.base, ease: EASE.out, stagger: STAGGER.tight })
    .from(edges, { drawSVG: 0, duration: 0.6, ease: EASE.both, stagger: STAGGER.base }, 0.35);
  ScrollTrigger.create({ trigger: svg, start: 'top bottom', end: 'bottom top', onToggle: (s) => { inView = s.isActive; sync(); } });

  return remove;
}
