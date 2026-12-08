import { core } from './state.js';

// Vagas: caixas do layout que dizem onde o núcleo fica e com que tamanho.
// Medidas em px da tela; u = quantos px vale uma unidade da cena.
const WIDE = 6.9;  // largura do núcleo montado, com as portas
const TALL = 6.4;  // altura das camadas separadas

const els = {
  hero: document.querySelector('.core'),
  build: document.querySelector('.layers'),
  contact: document.querySelector('.contact__slot'),
};
// cada caixa é medida no máximo uma vez por quadro
let rects = {};
const $ = (name) => (rects[name] ??= els[name].getBoundingClientRect());

const boxes = {
  hero() { const r = $('hero'); return { x: r.left + r.width / 2, y: r.top + r.height * 0.52, u: r.width / WIDE, r }; },
  build() { const r = $('build'); const u = Math.min(r.height / TALL, r.width / 4.6); return { x: r.left + Math.min(r.width * 0.38, r.width / 2 - 0.5 * u), y: r.top + r.height / 2, u, r }; },
  contact() { const r = $('contact'); return { x: r.left + r.width / 2, y: r.top + r.height / 2, u: Math.min(r.width, r.height * 1.15) / WIDE, r }; },
  // na margem à direita do conteúdo, que tem no máximo 1240 px
  corner() {
    const margin = (innerWidth - 1240) / 2;
    const size = Math.min(220, Math.max(128, margin * 1.1));
    return { x: innerWidth - Math.max(size / 2, margin / 2), y: innerHeight - size * 0.62, u: size / WIDE };
  },
};

const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, u: a.u + (b.u - a.u) * t });
const ease = (t) => t * t * (3 - 2 * t);

// Desktop: uma viagem só, guiada pelo scroll.
function travel() {
  if (core.toContact > 0) return { ...boxes.contact(), alpha: ease(Math.min(1, core.toContact * 2)), explode: 1 - ease(core.toContact), corner: 0, contact: core.toContact };
  let box = core.toBuild < 1 ? mix(boxes.hero(), boxes.build(), core.toBuild) : boxes.build();
  if (core.toCorner > 0) box = mix(box, boxes.corner(), ease(core.toCorner));
  // sem margem lateral, o canto ficaria em cima dos cases
  const room = innerWidth >= 1380 ? 1 - core.leave : 1 - Math.max(core.leave, core.toCorner);
  return { ...box, alpha: room, explode: core.explode * (1 - ease(core.toCorner)), corner: core.toCorner, contact: 0 };
}

// Celular: aparece na vaga mais visível; troca de vaga apagado.
let current = 'hero';
let alpha = 0;
function appear(dt) {
  const seen = (name) => { const r = $(name); return Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / Math.max(1, r.height); };
  const best = ['hero', 'build', 'contact'].reduce((a, b) => (seen(b) > seen(a) ? b : a), current);
  const want = best === current && seen(best) > 0.08 ? 1 : 0;
  alpha += (want - alpha) * (1 - Math.exp(-dt * 10));
  if (best !== current && alpha < 0.03) current = best;
  return { ...boxes[current](), alpha, explode: current === 'build' ? 1 : 0, corner: 0, contact: 0 };
}

export function currentView(dt) {
  rects = {};
  return core.desktop ? travel() : appear(dt);
}
