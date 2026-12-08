import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { Flip } from 'gsap/Flip';
import { DUR, EASE } from './tokens.js';
import { applyPreference, initMotionToggle } from './preference.js';
import { playIntro, skipIntro } from './intro.js';
import { navActive, navVisibility } from './nav.js';
import { initAnchors } from './anchors.js';
import { marquee } from './marquee.js';
import { chaptersPinned, chaptersStacked } from './chapters.js';
import { corePackets, diagram } from './diagram.js';
import { buildToCorner, casePort, corePointer, cornerToContact, heroToBuild, syncCore } from './core.js';
import { core, glOn } from '../three/state.js';
import { magnetic, tilt } from './pointer.js';
import { closing, heading, rise, riseEach, standUp, timeline } from './scroll.js';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, SplitText, DrawSVGPlugin, Flip);
gsap.defaults({ duration: DUR.base, ease: EASE.out });

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

// Tudo é criado na ordem da página: o ScrollTrigger recalcula nessa ordem, e o
// pin dos capítulos empurra o que vem depois.
function build({ desktop, fine }, signal) {
  const opts = { signal };
  const cleanups = [];
  const add = (fn) => fn && cleanups.push(fn);

  navVisibility(opts);
  core.desktop = desktop;
  corePointer({ fine, signal });
  if (!glOn()) corePackets(signal);
  if (desktop) heroToBuild();
  gsap.to('.hint', { opacity: 0, duration: DUR.quick, scrollTrigger: { start: 40, toggleActions: 'play none none reverse' } });
  add(marquee(opts));

  heading($('#como-h'), signal);
  add(desktop ? chaptersPinned(opts) : chaptersStacked(opts));

  if (desktop) buildToCorner();
  heading($('#projetos-h'), signal);
  for (const item of $$('.case')) {
    const visual = $('.case__visual', item);
    if (desktop) casePort(item);
    const stage = $('.stage', visual);
    rise(item.firstElementChild.children, item, signal);
    if (!stage) diagram($('.diagram', visual), signal);
    else if (desktop) {
      standUp(stage, visual);
      if (fine) tilt(visual, stage.firstElementChild, opts);
    }
  }

  if (desktop) cornerToContact();
  heading($('#mais-h'), signal);
  riseEach($$('.card'), signal);

  heading($('#exp-h'), signal);
  $$('.line').forEach((list) => timeline(list, signal));

  heading($('#sobre-h'), signal);
  rise($$('.about__photo, .about__text > :not(h2)'), $('.about'), signal);

  closing($('#contato-h'), signal);
  if (fine) magnetic($('.copy'), opts);

  return () => cleanups.forEach((fn) => fn());
}

export function initMotion() {
  // Recarregou no meio da página ou chegou por um link com #seção: o pin vai
  // empurrar tudo para baixo, então guarda o que está na tela para voltar.
  const top = (el) => el.getBoundingClientRect().top;
  const reading = window.scrollY > 0 && $$('main > section, footer').find((el) => el.getBoundingClientRect().bottom > 120);
  const readingTop = reading && top(reading);

  initAnchors();
  gsap.matchMedia().add(
    {
      always: '(min-width: 0px)',
      desktop: '(min-width: 1000px) and (min-height: 640px)',
      fine: '(hover: hover) and (pointer: fine)',
      reduce: '(prefers-reduced-motion: reduce)',
    },
    ({ conditions }) => {
      const motion = applyPreference(conditions.reduce);
      const listeners = new AbortController();
      const undo = motion ? build(conditions, listeners.signal) : null;
      const unmark = navActive({ motion });
      if (motion) playIntro();
      else skipIntro();
      syncCore();
      return () => {
        listeners.abort();
        unmark();
        undo?.();
      };
    },
  );
  initMotionToggle(() => gsap.matchMediaRefresh());
  if (reading) {
    ScrollTrigger.refresh();
    window.scrollBy({ top: top(reading) - readingTop, behavior: 'instant' });
  }
}
