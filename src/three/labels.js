import { Vector3 } from 'three';
import { t } from '../i18n/lang.js';

const LAYERS = t(['Domínio', 'APIs', 'Dados', 'IA', 'Entrega'], ['Domain', 'APIs', 'Data', 'AI', 'Delivery']);
const PORT_NAMES = t({}, { IA: 'AI', Fila: 'Queue', Banco: 'Database' }); // o nome interno da porta segue em português
const v = new Vector3();

// Rótulos em HTML sobre o canvas. Decorativos: os mesmos nomes estão no texto.
export function createLabels(ports) {
  const box = document.createElement('div');
  box.className = 'gl-labels';
  box.setAttribute('aria-hidden', 'true');
  const make = (cls, html) => {
    const el = document.createElement('span');
    el.className = cls;
    el.innerHTML = html;
    box.append(el);
    return el;
  };
  const portEls = ports.map((p) => make('gl-port', PORT_NAMES[p.name] ?? p.name));
  const layerEls = LAYERS.map((name, i) => make('gl-layer', `<b>${i + 1}</b>${name}`));
  document.body.append(box);

  function place(el, opacity, camera, w, h, x) {
    const o = opacity.toFixed(2);
    if (el.shown !== o) el.style.opacity = el.shown = o;
    if (opacity < 0.01) return;
    v.project(camera);
    if (x !== undefined) v.x = x; // rótulos alinhados em coluna
    el.style.transform = `translate(${((v.x + 1) * w) / 2}px, ${((1 - v.y) * h) / 2}px)`;
  }

  return {
    box,
    update({ camera, w, h, ports: items, portShow, corner, spin, plates, layerShow, lit, tilt, pxPerUnit }) {
      items.forEach((p, i) => {
        v.copy(p.group.position);
        v.y -= 0.42;
        v.applyMatrix4(spin);
        // atrás do núcleo, some; no canto, só a porta acesa tem nome, embaixo
        const depth = Math.min(1, Math.max(0.15, (v.z / (pxPerUnit * 3)) * 0.5 + 0.75));
        const base = corner > 0.5 ? (p.glow > 0.5 ? 1 : 0) : depth;
        if (corner > 0.5) v.set(0, -2.5, 0).applyMatrix4(tilt);
        place(portEls[i], base * portShow * p.intro, camera, w, h);
        portEls[i].classList.toggle('is-on', p.glow > 0.5);
      });
      const x = v.set(plates.plateR + 0.35, 0, 0).applyMatrix4(tilt).project(camera).x;
      layerEls.forEach((el, i) => {
        v.set(plates.plateR, plates.plateY(i), 0).applyMatrix4(tilt);
        place(el, layerShow, camera, w, h, x);
        el.classList.toggle('is-on', i === lit);
      });
    },
    dispose: () => box.remove(),
  };
}
