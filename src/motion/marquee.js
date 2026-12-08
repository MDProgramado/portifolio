import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function marquee({ signal }) {
  const strip = document.querySelector('.stack');
  const track = strip.querySelector('.stack__track');
  const clone = track.firstElementChild.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  track.append(clone);

  const loop = gsap.to(track, { xPercent: -50, duration: 42, ease: 'none', repeat: -1, paused: true });
  let inView = false;
  let hover = false;
  const sync = () => loop.paused(!inView || hover);
  ScrollTrigger.create({ trigger: strip, start: 'top bottom', end: 'bottom top', onToggle: (s) => { inView = s.isActive; sync(); } });
  strip.addEventListener('pointerenter', () => { hover = true; sync(); }, { signal });
  strip.addEventListener('pointerleave', () => { hover = false; sync(); }, { signal });

  return () => clone.remove();
}
