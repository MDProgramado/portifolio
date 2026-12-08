import {
  Color, DirectionalLight, Group, HemisphereLight, MathUtils, PMREMGenerator, PerspectiveCamera, Scene, Vector3, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import { core, failGl } from './state.js';
import { detect, watch } from './quality.js';
import { createLayers, look } from './layers.js';
import { createPorts } from './ports.js';
import { createPackets } from './packets.js';
import { createLabels } from './labels.js';
import { currentView } from './slots.js';

const root = document.documentElement;
const VIEW_H = 10; // altura visível no plano z = 0, em unidades da cena
const FOV = 24;
const TILT = 0.5;

// devolve a vez ao navegador entre uma parte pesada e outra
const breathe = () => new Promise((r) => setTimeout(r, 30));

export async function mount() {
  const canvas = document.createElement('canvas');
  canvas.className = 'gl-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  // GPU só por software: melhor o desenho estático
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, failIfMajorPerformanceCaveat: true });
  document.body.append(canvas);

  const quality = detect(renderer);
  renderer.setPixelRatio(quality.dpr);
  await breathe();

  const scene = new Scene();
  const background = new Color(0x0a0d14);
  const camera = new PerspectiveCamera(FOV, 1, 1, 100);
  camera.position.z = VIEW_H / 2 / Math.tan(MathUtils.degToRad(FOV / 2));

  let env = null;
  look.cheap = quality.cheap;
  if (look.cheap) scene.add(new HemisphereLight(0xa9c8ef, 0x1a2a44, 1.1));
  else {
    const pmrem = new PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    env = pmrem.fromScene(room, 0.04);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.4;
    room.dispose();
    pmrem.dispose();
  }
  await breathe();
  const key = new DirectionalLight(0xbfe1ff, 1.5);
  key.position.set(-4, 6, 8);
  scene.add(key);

  // rig: posição e tamanho · tilt: ângulo de câmera e cursor · spin: giro
  const rig = new Group();
  const tilt = new Group();
  const spin = new Group();
  const layers = createLayers();
  const ports = createPorts(layers.top);
  const packets = createPackets(quality.packets, ports.items);
  spin.add(layers.group, ports.group);
  tilt.add(spin);
  rig.add(tilt);
  scene.add(rig, packets.mesh);
  const labels = createLabels(ports.items);

  let w = 0;
  let h = 0;
  let composer = null;
  function resize(force) {
    const nw = canvas.clientWidth;
    const nh = canvas.clientHeight;
    if (!force && nw === w && nh === h) return;
    w = nw;
    h = nh;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    composer?.setSize(w, h);
  }
  resize(true);
  const observer = new ResizeObserver(() => resize());
  observer.observe(canvas);

  // degraus de qualidade, um por vez
  const steps = [
    () => { composer?.dispose(); composer = null; },
    () => { renderer.setPixelRatio(Math.min(quality.dpr, 1.25)); resize(true); },
    () => { renderer.setPixelRatio(1); packets.limit(quality.packets / 3); resize(true); },
  ];
  if (!quality.bloom) steps.shift();
  const monitor = watch(() => steps.shift()?.());

  const target = new Vector3();
  // px da tela, a partir do centro do núcleo, em unidades da cena
  const toWorld = (v, dx, dy) => v.set(dx / (h / VIEW_H), -dy / (h / VIEW_H), 0);
  const button = document.querySelector('.copy');
  let angle = 0;
  let shown = null;

  function frame(time, delta) {
    if (document.hidden) return;
    const dt = Math.min(delta, 50) / 1000;
    const view = currentView(dt);
    const on = view.alpha > 0.01;
    if (on !== shown) {
      shown = on;
      canvas.style.visibility = labels.box.style.visibility = on ? 'visible' : 'hidden';
    }
    if (!on) return; // fora de cena: nada é desenhado
    canvas.style.opacity = labels.box.style.opacity = view.alpha.toFixed(3);
    const front = !core.desktop || view.corner > 0.5;
    root.classList.toggle('gl-front', front);

    const unit = h / VIEW_H;
    const { explode } = view;
    const portShow = 1 - Math.min(1, explode * 2);
    const lit = explode > 0.25 && !view.contact ? core.chapter : 0;

    angle += dt * MathUtils.lerp(0.16, 0.07, explode);
    // o núcleo fica na origem e a lente desliza: fora do centro da tela ele não
    // entorta com a perspectiva
    camera.setViewOffset(w, h, w / 2 - view.x, h / 2 - view.y, w, h);
    rig.scale.setScalar(view.u / unit);
    tilt.rotation.set(TILT + core.tiltX, core.tiltY, 0);
    spin.rotation.y = angle + core.drag;

    layers.update(dt, { explode, lit });
    ports.update(dt, { show: portShow, port: view.corner > 0.5 ? core.port : null });
    scene.updateMatrixWorld();

    if (view.contact) { const r = button.getBoundingClientRect(); toWorld(target, r.left + r.width / 2 - view.x, r.bottom - 6 - view.y); }
    packets.update(dt, { frame: spin.matrixWorld, scale: rig.scale.x, show: portShow * ports.items[0].intro * (1 - view.corner), converge: view.contact, target, dip: 120 / unit });
    labels.update({ camera, w, h, ports: ports.items, portShow, corner: view.corner, spin: spin.matrixWorld, plates: layers, layerShow: Math.max(0, explode * 2.5 - 1.5), lit, tilt: tilt.matrixWorld, pxPerUnit: rig.scale.x });

    // na frente do conteúdo o canvas precisa ser transparente, e o bloom não é
    const glow = composer && !front;
    scene.background = glow ? background : null;
    if (glow) composer.render(dt);
    else renderer.render(scene, camera);
    monitor.frame(performance.now());
  }

  // monta de fora para dentro
  const outsideIn = [...layers.items].reverse();
  if (core.desktop) gsap.set([...outsideIn, ...ports.items], { intro: 0 });
  await renderer.compileAsync(scene, camera);
  root.classList.add('gl-ready');
  gsap.ticker.add(frame);
  const intro = gsap.timeline()
    .to(outsideIn, { intro: 1, duration: 0.9, ease: 'expo.out', stagger: 0.12 })
    .to(ports.items, { intro: 1, duration: 0.5, ease: 'power3.out', stagger: 0.06 }, 0.7);

  if (quality.bloom) {
    import('./bloom.js').then((m) => m.createBloom(renderer, scene, camera, w, h)).then((c) => { if (alive && steps.length === 3) composer = c; else c.dispose(); }).catch(() => {});
  }

  let alive = true;
  function unmount() {
    if (!alive) return;
    alive = false;
    gsap.ticker.remove(frame);
    intro.kill();
    observer.disconnect();
    labels.dispose();
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); o.dispose?.(); });
    env?.dispose();
    composer?.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    root.classList.remove('gl-ready', 'gl-front');
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (!alive) return;
    failGl();
    unmount();
  });
  return unmount;
}
