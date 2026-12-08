import { InstancedMesh, Matrix4, MeshBasicMaterial, OctahedronGeometry, Quaternion, Vector3 } from 'three';

// Pacotes: saem das portas e caem no domínio. No contato, saem do núcleo e
// convergem para o botão.
export function createPackets(count, ports) {
  const mesh = new InstancedMesh(new OctahedronGeometry(0.032), new MeshBasicMaterial({ color: 0x8fd0ff }), count);
  mesh.frustumCulled = false;
  const seeds = Array.from({ length: count }, (_, i) => ({
    path: ports[i % ports.length].points,
    t: Math.random(),
    speed: 0.09 + Math.random() * 0.1,
    jitter: new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5),
    size: 0.5 + Math.random() * 0.7,
  }));

  const p = new Vector3();
  const q = new Vector3();
  const s = new Vector3();
  const spin = new Quaternion();
  const m = new Matrix4();
  let visible = count;

  return {
    mesh,
    limit(n) { visible = Math.min(visible, n); },
    // frame: matriz do grupo que gira. target: botão, a partir do centro do núcleo.
    update(dt, { frame, scale, show, converge, target, dip }) {
      mesh.count = show > 0.01 ? visible : 0;
      for (let i = 0; i < mesh.count; i++) {
        const k = seeds[i];
        k.t = (k.t + k.speed * dt) % 1;
        const f = k.t * (k.path.length - 1);
        const a = Math.floor(f);
        // espalhados na porta, juntos no centro
        p.lerpVectors(k.path[a], k.path[a + 1], f - a).addScaledVector(k.jitter, 0.7 * (1 - k.t)).applyMatrix4(frame);
        if (converge > 0) {
          const t = k.t;
          // curva que desce logo e chega por baixo: não cruza os links
          const u = 1 - t;
          const low = target.y - dip;
          q.x = 3 * u * u * t * target.x * 0.1 + 3 * u * t * t * target.x * 0.9 + t * t * t * target.x;
          q.y = 3 * u * u * t * low * 1.15 + 3 * u * t * t * low * 1.15 + t * t * t * target.y;
          q.z = 0;
          q.addScaledVector(k.jitter, Math.sin(t * Math.PI) * 0.5);
          // só parte deles faz a viagem; o resto segue alimentando o núcleo
          if (i % 3 === 0) p.lerp(q, converge);
        }
        const fade = Math.min(1, k.t * 8, (1 - k.t) * 8);
        m.compose(p, spin, s.setScalar(scale * k.size * fade * show));
        mesh.setMatrixAt(i, m);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
