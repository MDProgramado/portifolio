import { gsap } from 'gsap';
import { DUR, EASE, STAGGER } from './tokens.js';
import { onSeen, whileSeen } from './seen.js';

// Um pacote é um traço curto que corre sobre uma cópia da linha.
function packets(svg, selector, signal, delay = 0) {
  const copies = [...svg.querySelectorAll(selector)].map((path) => {
    const copy = path.cloneNode();
    copy.removeAttribute('marker-end');
    copy.removeAttribute('style');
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
  signal.addEventListener('abort', () => {
    tl.kill();
    copies.forEach((c) => c.remove());
  });
  whileSeen(svg, signal, (seen) => tl.paused(!seen));
}

export function corePackets(signal) {
  // espera o núcleo terminar de montar
  packets(document.querySelector('.core'), '.hx-link', signal, 2);
}

export function diagram(svg, signal) {
  onSeen(svg, { line: 75, signal }, () => {
    const edges = svg.querySelectorAll('.dg-edge');
    const clear = () => gsap.set(edges, { clearProps: 'all' });
    svg.classList.remove('pre');
    gsap.set(edges, { markerEnd: 'none' }); // a seta só aparece com a linha pronta
    const tl = gsap.timeline({ onComplete() { clear(); packets(svg, '.dg-edge', signal); } })
      .from(svg.querySelectorAll('.dg-node'), { autoAlpha: 0, y: 10, duration: DUR.base, ease: EASE.out, stagger: STAGGER.tight })
      .from(edges, { drawSVG: 0, duration: 0.6, ease: EASE.both, stagger: STAGGER.base }, 0.35);
    signal.addEventListener('abort', () => { tl.progress(1, true).kill(); clear(); });
  });
}
