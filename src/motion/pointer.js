import { gsap } from 'gsap';

const quick = { duration: 0.45, ease: 'power3' };

// Moldura que inclina até 6° na direção do cursor.
export function tilt(area, frame, { signal }) {
  const rx = gsap.quickTo(frame, 'rotationX', quick);
  const ry = gsap.quickTo(frame, 'rotationY', quick);
  area.addEventListener('pointermove', (e) => {
    const r = area.getBoundingClientRect();
    ry(gsap.utils.mapRange(0, r.width, -6, 6, e.clientX - r.left));
    rx(gsap.utils.mapRange(0, r.height, 6, -6, e.clientY - r.top));
  }, { signal });
  area.addEventListener('pointerleave', () => { rx(0); ry(0); }, { signal });
}

// Botão que se desloca até 8 px na direção do cursor.
export function magnetic(button, { signal }) {
  const x = gsap.quickTo(button, 'x', quick);
  const y = gsap.quickTo(button, 'y', quick);
  button.addEventListener('pointermove', (e) => {
    const r = button.getBoundingClientRect();
    x(gsap.utils.clamp(-8, 8, (e.clientX - r.left - r.width / 2) * 0.12));
    y(gsap.utils.clamp(-8, 8, (e.clientY - r.top - r.height / 2) * 0.3));
  }, { signal });
  button.addEventListener('pointerleave', () => { x(0); y(0); }, { signal });
}
