import { Color, CylinderGeometry, EdgesGeometry, Group, LineBasicMaterial, LineSegments, MathUtils, Mesh, MeshLambertMaterial, MeshStandardMaterial } from 'three';

const { lerp } = MathUtils;
const DARK = new Color(0x1c3150);
const ACCENT = new Color(0x5ab9fc);
const LIT = new Color(0x3f9fe8);
const EDGE = new Color(0x2f6690);

// De dentro para fora: Domínio, APIs, Dados, IA, Entrega.
const SHAPE = [
  { r: 0.66, h: 1.75 },
  { r: 1.08, h: 1.15 },
  { r: 1.5, h: 0.74 },
  { r: 1.92, h: 0.42 },
  { r: 2.34, h: 0.2 },
];
const FLOOR = -0.7;
const PLATE = { r: 1.36, h: 0.3, gap: 1.2 };

// celular e GPU fraca: sem reflexos, shader bem mais barato
export const look = { cheap: false };

export function hexPrism(r, h) {
  const geometry = new CylinderGeometry(r, r, h, 6);
  const base = { color: DARK, flatShading: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 };
  const material = look.cheap ? new MeshLambertMaterial(base) : new MeshStandardMaterial({ ...base, metalness: 0.85, roughness: 0.48 });
  const edge = new LineBasicMaterial({ color: EDGE });
  const group = new Group();
  group.add(new Mesh(geometry, material), new LineSegments(new EdgesGeometry(geometry), edge));
  return { group, glow: 0, paint(g) { // 0 = escuro, 1 = aceso
    material.color.lerpColors(DARK, LIT, g);
    material.emissive.copy(ACCENT).multiplyScalar(g * (look.cheap ? 0.4 : 0.22));
    if (!look.cheap) material.metalness = lerp(0.85, 0, g);
    edge.color.lerpColors(EDGE, ACCENT, 0.25 + 0.75 * g);
  } };
}

export function createLayers() {
  const group = new Group();
  const items = SHAPE.map(({ r, h }) => {
    const prism = hexPrism(r, h);
    group.add(prism.group);
    return { ...prism, r, h, intro: 1 };
  });

  const plateY = (i) => (2 - i) * PLATE.gap;

  function update(dt, { explode, lit }) {
    items.forEach((l, i) => {
      const on = i === lit ? 1 : 0;
      l.glow = MathUtils.damp(l.glow, on, 8, dt);
      l.paint(l.glow);
      const grow = lerp(0.6, 1, l.intro) * (1 + 0.12 * l.glow * explode);
      const radius = lerp(l.r, PLATE.r, explode);
      const height = lerp(l.h, PLATE.h, explode);
      l.group.scale.set((radius / l.r) * grow, (height / l.h) * lerp(0.6, 1, l.intro), (radius / l.r) * grow);
      l.group.position.y = lerp(FLOOR + l.h / 2, plateY(i), explode) - (1 - l.intro) * 0.5;
      l.group.visible = l.intro > 0.01;
    });
  }

  return { group, items, plateY, plateR: PLATE.r, top: FLOOR + SHAPE[0].h, update };
}
