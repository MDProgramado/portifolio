import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DUR, EASE } from './tokens.js';

export function navVisibility({ signal }) {
  const nav = document.querySelector('.nav');
  let hidden = false;
  const set = (hide) => {
    if (hide === hidden) return;
    hidden = hide;
    gsap.to(nav, { yPercent: hide ? -100 : 0, duration: hide ? 0.25 : 0.35, ease: hide ? EASE.in : EASE.out, overwrite: true });
  };
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => set(self.direction === 1 && self.scroll() > 240 && !nav.contains(document.activeElement)),
  });
  nav.addEventListener('focusin', () => set(false), { signal });
}

// Deve rodar por último: depende da altura que o pin dos capítulos acrescenta.
export function navActive({ motion }) {
  const box = document.querySelector('.nav__links');
  const line = box.querySelector('.nav__line');
  const ranges = [
    ['#como', '#como', '#como'],
    ['#projetos', '#projetos', '#mais'],
    ['#sobre', '#experiencia', '#sobre'],
    ['#contato', '#contato', '#contato'],
  ];
  let current = null;

  const mark = (link) => {
    if (link === current) return;
    const first = !current;
    current?.removeAttribute('aria-current');
    current = link;
    if (!link) {
      gsap.to(line, { opacity: 0, duration: motion ? DUR.quick : 0, overwrite: 'auto' });
      return;
    }
    link.setAttribute('aria-current', 'true');
    const to = { x: link.offsetLeft + 14, scaleX: (link.offsetWidth - 28) / 100 };
    if (first || !motion) gsap.set(line, to);
    else gsap.to(line, { ...to, duration: 0.4, ease: EASE.both, overwrite: 'auto' });
    gsap.to(line, { opacity: 1, duration: motion ? DUR.quick : 0 });
  };

  for (const [href, from, to] of ranges) {
    const link = box.querySelector(`a[href="${href}"]`);
    ScrollTrigger.create({
      trigger: from,
      endTrigger: to,
      start: 'top 45%',
      // um passo além do fim: em progress 1 o trigger já não conta como ativo
      end: href === '#contato' ? () => ScrollTrigger.maxScroll(window) + 100 : 'bottom 45%',
      onToggle: (self) => {
        if (self.isActive) mark(link);
        else if (current === link) mark(null);
      },
    });
  }
  return () => mark(null);
}
