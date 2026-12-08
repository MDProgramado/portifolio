import { BufferGeometry, CatmullRomCurve3, Group, Line, LineBasicMaterial, MathUtils, Vector3 } from 'three';
import { hexPrism } from './layers.js';

export const PORTS = ['IA', 'Fila', 'Banco', 'Deploy', 'API'];
const RADIUS = 3.15;

export function createPorts(top) {
  const group = new Group();
  const lineMaterial = new LineBasicMaterial({ color: 0x5ab9fc, transparent: true, opacity: 0.28, depthWrite: false });
  const items = PORTS.map((name, i) => {
    const angle = (i / PORTS.length) * Math.PI * 2 - 0.9;
    const dir = new Vector3(Math.cos(angle), 0, Math.sin(angle));
    const position = dir.clone().multiplyScalar(RADIUS).setY(i % 2 ? 0.75 : 0.15);
    const curve = new CatmullRomCurve3([
      position.clone(),
      dir.clone().multiplyScalar(2.4).setY(1.05),
      dir.clone().multiplyScalar(1.25).setY(top + 0.35),
      new Vector3(0, top, 0),
    ]);
    const points = curve.getPoints(48);
    const line = new Line(new BufferGeometry().setFromPoints(points), lineMaterial);
    const prism = hexPrism(0.3, 0.2);
    prism.group.position.copy(position);
    group.add(prism.group, line);
    return { ...prism, name, points, intro: 1 };
  });

  function update(dt, { show, port }) {
    group.visible = show > 0.01;
    lineMaterial.opacity = 0.28 * show * items[0].intro;
    for (const p of items) {
      p.glow = MathUtils.damp(p.glow, p.name === port ? 1 : 0, 8, dt);
      p.paint(p.glow);
      p.group.scale.setScalar(Math.max(0.001, show * p.intro * (1 + 0.6 * p.glow)));
    }
  }

  return { group, items, update };
}
