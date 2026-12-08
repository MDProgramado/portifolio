import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { core, failGl, glOn } from '../three/state.js';

// --- carregamento: o three só baixa depois do primeiro paint ---
let unmount = null;
let loading = null;
const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 200));

// No celular o núcleo fica abaixo da dobra: só baixa quando a pessoa rola ou
// toca. Até lá, o desenho em SVG ocupa o lugar dele.
const wanted = () => new Promise((go) => {
  if (core.desktop || window.scrollY > 0) { go(); return; }
  for (const type of ['scroll', 'pointerdown', 'keydown']) window.addEventListener(type, go, { once: true, passive: true });
});

function giveUp() {
  failGl();
  ScrollTrigger.refresh();
}

export function syncCore() {
  if (!glOn()) {
    unmount?.();
    unmount = null;
    return;
  }
  if (unmount || loading) return;
  loading = wanted()
    .then(() => new Promise((r) => idle(r, { timeout: 1500 })))
    .then(() => import('../three/index.js'))
    .then((m) => glOn() && m.mount())
    .then((fn) => { unmount = fn || null; })
    .catch(giveUp)
    .finally(() => { loading = null; if (!glOn()) syncCore(); else if (!unmount) syncCore(); });
}

// --- o caminho do núcleo pela página ---
const move = (prop, scrollTrigger) => gsap.fromTo(core, { [prop]: 0 }, { [prop]: 1, ease: 'none', immediateRender: false, scrollTrigger: { scrub: 0.5, ...scrollTrigger } });

export function heroToBuild() {
  move('toBuild', { trigger: '.hero', start: 'top top', endTrigger: '.build__pin', end: 'top top', scrub: true });
}
export function buildToCorner() {
  move('toCorner', { trigger: '#projetos', start: 'top 85%', end: 'top 15%' });
}
export function casePort(item) {
  ScrollTrigger.create({ trigger: item, start: 'top 60%', end: 'bottom 60%', onToggle: (s) => { if (s.isActive) core.port = item.dataset.port; } });
}
export function cornerToContact() {
  move('leave', { trigger: '#mais', start: 'top 90%', end: 'top 55%' });
  move('toContact', { trigger: '#contato', start: 'top 75%', end: () => Math.min(ScrollTrigger.maxScroll(window), document.querySelector('#contato').getBoundingClientRect().top + window.scrollY - innerHeight * 0.1) });
}

// --- cursor (±8°) e arraste no toque ---
export function corePointer({ fine, signal }) {
  if (fine) {
    const max = (8 * Math.PI) / 180;
    const x = gsap.quickTo(core, 'tiltX', { duration: 0.8, ease: 'power3' });
    const y = gsap.quickTo(core, 'tiltY', { duration: 0.8, ease: 'power3' });
    window.addEventListener('pointermove', (e) => {
      x((e.clientY / innerHeight - 0.5) * 2 * max);
      y((e.clientX / innerWidth - 0.5) * 2 * max);
    }, { signal, passive: true });
    return;
  }
  const area = document.querySelector('.core-slot');
  let last = null;
  area.addEventListener('pointerdown', (e) => { last = e.clientX; area.setPointerCapture(e.pointerId); }, { signal });
  area.addEventListener('pointermove', (e) => {
    if (last === null) return;
    gsap.to(core, { drag: `+=${(e.clientX - last) * 0.012}`, duration: 0.4, ease: 'power3.out', overwrite: true });
    last = e.clientX;
  }, { signal });
  for (const type of ['pointerup', 'pointercancel']) area.addEventListener(type, () => { last = null; }, { signal });
}
