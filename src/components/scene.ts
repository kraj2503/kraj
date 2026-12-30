import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Shared, mutable view state. React writes it, the render loop reads it. */
export type SceneState = {
  /** Open layer, or -1 while the hero is showing. */
  layer: number;
  /** A simulated request is travelling through the stack. */
  running: boolean;
  /** Layer the request is resting on, or null when there is none. */
  ball: number | null;
  /** False while other content covers the canvas, so nothing is drawn. */
  visible: boolean;
};

const COLORS = ["#f0573f", "#b8a6f0", "#f5b52a", "#2446d8", "#0f5c46", "#c9ccd2"];
const THICKNESS = 0.34;
const TOP = THICKNESS / 2;
const WIDTH = 4;
const CLOSED_GAP = 0.7;
const OPEN_GAP = 1.12;

type Message = { mesh: THREE.Mesh; start: number; length: number; offset: number; speed: number };

export function createScene(
  canvas: HTMLCanvasElement,
  state: SceneState,
  onPick: (layer: number) => void,
) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.62;

  const camera = new THREE.PerspectiveCamera(22, 1, 1, 100);
  const sun = new THREE.DirectionalLight("#fff", 2.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 9;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 9, bottom: -9, near: 1, far: 40 });
  scene.add(sun, sun.target);

  const machine = new THREE.Group();
  scene.add(machine);

  /* ---------- helpers ---------- */
  const material = (color: string, options: THREE.MeshPhysicalMaterialParameters = {}) =>
    new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.42,
      clearcoat: 0.35,
      clearcoatRoughness: 0.4,
      ...options,
    });
  const white = material("#ffffff");
  const ink = material("#1b1b1f");
  const box = (w: number, h: number, d: number, r = 0.06) =>
    new RoundedBoxGeometry(w, h, d, 4, Math.min(r, h / 2 - 0.001, w / 2 - 0.001, d / 2 - 0.001));

  const plate = plateGeometry();
  const faces = COLORS.map((c, i) =>
    i === 5 ? material(c, { metalness: 0.55, roughness: 0.38 }) : material(c),
  );
  const layers = faces.map((face, i) => {
    const group = new THREE.Group();
    group.userData.layer = i;
    group.add(new THREE.Mesh(plate, face));
    machine.add(group);
    return group;
  });
  const shade = (i: number, k: number) => {
    const m = faces[i].clone();
    m.color.multiplyScalar(k);
    return m;
  };
  const put = (
    i: number,
    geometry: THREE.BufferGeometry,
    m: THREE.Material,
    x: number,
    z: number,
    y = 0,
  ) => {
    const mesh = new THREE.Mesh(geometry, m);
    mesh.position.set(x, TOP + y, z);
    layers[i].add(mesh);
    return mesh;
  };

  /* The corner nearest the viewer stays clear on every slab: the request lands there. */

  // Agents: a root agent, its sub-agents, and the approval gate
  const dome = (r: number) => new THREE.SphereGeometry(r, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  const link = shade(0, 0.55);
  put(0, dome(0.3), ink, -0.35, -0.35);
  [[-1.4, -1.4], [0.7, -1.4], [-1.4, 0.75], [-0.3, 1.3], [1.4, -0.5]].forEach(([x, z]) => {
    put(0, dome(0.2), white, x, z);
    const dx = x + 0.35;
    const dz = z + 0.35;
    const bar = put(0, box(Math.hypot(dx, dz), 0.05, 0.08, 0.02), link, x - dx / 2, z - dz / 2);
    bar.rotation.y = -Math.atan2(dz, dx);
  });
  put(0, box(1.98, 0.05, 0.08, 0.02), link, 0.35, 0.35).rotation.y = -Math.PI / 4;
  put(0, new THREE.TorusGeometry(0.3, 0.055, 14, 40, Math.PI), ink, 1.05, 1.05).rotation.y = 0.12;

  // Memory: points in vector space, with the nearest matches to one query raised
  const pin = new THREE.SphereGeometry(0.105, 24, 16);
  const dim = shade(1, 0.62);
  const query = new THREE.Vector2(-0.35, -0.35);
  for (let a = 0; a < 7; a++) {
    for (let b = 0; b < 7; b++) {
      if (a > 4 && b > 4) continue;
      const x = -1.45 + a * 0.48 + Math.sin(a * 7 + b * 3) * 0.09;
      const z = -1.45 + b * 0.48 + Math.cos(a * 5 + b * 11) * 0.09;
      const distance = query.distanceTo(new THREE.Vector2(x, z));
      if (distance < 0.3) continue;
      put(1, pin, distance < 0.85 ? white : dim, x, z, distance < 0.85 ? 0.12 : 0.05);
    }
  }
  put(1, new THREE.SphereGeometry(0.2, 32, 20), ink, query.x, query.y, 0.14);
  const ring = put(1, new THREE.TorusGeometry(0.88, 0.025, 10, 72), ink, query.x, query.y, 0.02);
  ring.rotation.x = Math.PI / 2;

  // Models: scores that climb with each boosting round
  const amber = shade(2, 0.8);
  for (let a = 0; a < 5; a++) {
    for (let b = 0; b < 5; b++) {
      if (a === 4 && b === 4) continue;
      const h = 0.07 + (4 - b) * 0.05 + ((a * 3 + b) % 3) * 0.02;
      const m = a === 2 ? ink : (a + b) % 2 ? white : amber;
      put(2, box(0.5, h, 0.5, 0.05), m, -1.35 + a * 0.67, -1.35 + b * 0.67, h / 2 - 0.01);
    }
  }

  // Interface: a small screen layout
  put(3, box(3.3, 0.1, 0.42, 0.05), white, 0, -1.4, 0.03);
  put(3, box(0.22, 0.06, 0.22, 0.03), faces[3], -1.4, -1.4, 0.09);
  put(3, box(1.9, 0.12, 1.5, 0.05), white, -0.7, -0.2, 0.04);
  put(3, box(1.2, 0.12, 0.66, 0.05), ink, 1.05, -0.62, 0.04);
  put(3, box(1.2, 0.12, 0.66, 0.05), white, 1.05, 0.22, 0.04);
  put(3, box(1.1, 0.16, 0.4, 0.08), faces[0], -1.1, 1.05, 0.06);
  put(3, box(0.9, 0.05, 0.1, 0.02), faces[3], -0.95, -0.5, 0.11);
  put(3, box(1.3, 0.05, 0.1, 0.02), faces[3], -0.75, -0.25, 0.11);

  // Services: messages moving along queues
  const messages: Message[] = [];
  const lane = shade(4, 0.5);
  [-1.2, -0.45, 0.3, 1.05].forEach((z, t) => {
    const short = t === 3;
    const length = short ? 2.4 : 3.3;
    const x = short ? -0.45 : 0;
    const count = short ? 4 : 5;
    put(4, box(length, 0.04, 0.5, 0.02), lane, x, z);
    for (let n = 0; n < count; n++) {
      messages.push({
        mesh: put(4, box(0.34, 0.2, 0.34, 0.05), n === t ? faces[2] : white, 0, z, 0.11),
        start: x - length / 2 + 0.2,
        length: length - 0.4,
        offset: n / count + t * 0.13,
        speed: 0.035 + t * 0.012,
      });
    }
  });

  // Platform: cooling fins and feet
  for (let n = 0; n < 9; n++) {
    const short = n > 6;
    put(5, box(short ? 2.1 : 3.2, 0.2, 0.12, 0.04), ink, short ? -0.55 : 0, -1.5 + n * 0.36, 0.08);
  }
  [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]].forEach(([x, z]) =>
    put(5, new THREE.CylinderGeometry(0.26, 0.22, 0.16, 32), ink, x, z, -THICKNESS - 0.07),
  );

  const meshes = layers.map((group) => {
    const list: THREE.Mesh[] = [];
    group.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.castShadow = o.receiveShadow = true;
        list.push(o);
      }
    });
    return list;
  });

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 40, 24),
    material("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.25 }),
  );
  ball.castShadow = true;
  ball.visible = false;
  machine.add(ball);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.ShadowMaterial({ opacity: 0.13 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  /* ---------- layout ---------- */
  function targets() {
    const open = state.layer;
    if (open < 0) {
      const gap = state.running ? OPEN_GAP : CLOSED_GAP;
      return { y: layers.map((_, i) => (2.5 - i) * gap), look: 0, tall: state.running ? 9 : 7.2 };
    }
    const below = 5 - open;
    return {
      y: layers.map((_, i) => (open - i) * CLOSED_GAP + (i < open ? 4.4 : 0)),
      look: -0.1 - below * 0.3,
      tall: 5.6 + below * 0.38,
    };
  }
  const current = { ...targets(), tiltX: 0, tiltY: 0 };

  let width = 0;
  let height = 0;
  function frame() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w !== width || h !== height) {
      width = w;
      height = h;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(w, h, false);
    }
    const narrow = w <= 820;
    const view = 2 * Math.tan((camera.fov * Math.PI) / 360);
    const distance = Math.max(
      current.tall / view / (narrow ? 0.44 : 0.88),
      6.3 / ((view * w) / h) / (narrow ? 0.96 : 0.54),
    );
    camera.position.set(distance * 0.612, current.look + distance * 0.5, distance * 0.612);
    camera.lookAt(0, current.look, 0);
    camera.aspect = w / h;
    camera.far = distance + 40;
    camera.setViewOffset(w, h, narrow ? 0 : -w * 0.215, narrow ? h * 0.235 : -h * 0.02, w, h);
  }

  /* ---------- pointer ---------- */
  const pointer = { x: 0, y: 0 };
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const pick = (e: MouseEvent) => {
    ndc.set((e.clientX / width) * 2 - 1, 1 - (e.clientY / height) * 2);
    raycaster.setFromCamera(ndc, camera);
    const found = raycaster.intersectObjects(layers, true)[0]?.object;
    return found ? meshes.findIndex((list) => list.includes(found as THREE.Mesh)) : -1;
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    pointer.x = e.clientX / innerWidth - 0.5;
    pointer.y = e.clientY / innerHeight - 0.5;
  };
  const onHover = (e: PointerEvent) => {
    canvas.style.cursor = pick(e) >= 0 ? "pointer" : "";
  };
  const onClick = (e: MouseEvent) => {
    const i = pick(e);
    if (i >= 0) onPick(i);
  };
  addEventListener("pointermove", onMove);
  canvas.addEventListener("pointermove", onHover);
  canvas.addEventListener("click", onClick);

  /* ---------- loop ---------- */
  const from = new THREE.Vector3();
  const to = new THREE.Vector3();
  let ballAt: number | null = null;
  let ballProgress = 1;
  let time = 0;
  const clock = new THREE.Clock();

  function moveBall(dt: number, still: boolean) {
    if (state.ball === null) {
      ball.visible = false;
      ballAt = null;
      return;
    }
    if (state.ball !== ballAt) {
      if (ballAt === null) from.set(1.5, layers[0].position.y + 2.5, 1.5);
      else from.copy(ball.position);
      ballAt = state.ball;
      ballProgress = still ? 1 : 0;
      ball.visible = true;
    }
    ballProgress = Math.min(1, ballProgress + dt / 0.9);
    to.set(1.5, layers[ballAt].position.y + TOP + 0.2, 1.5);
    const eased = ballProgress * ballProgress * (3 - 2 * ballProgress);
    const out = Math.sin(Math.PI * eased);
    ball.position.lerpVectors(from, to, eased);
    ball.position.x += out;
    ball.position.z += out;
  }

  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!state.visible) return;
    const still = reduced.matches;
    if (!still) time += dt;
    const k = still ? 1 : 1 - Math.exp(-dt * 5.5);
    const target = targets();

    layers.forEach((group, i) => {
      current.y[i] += (target.y[i] - current.y[i]) * k;
      group.position.y = current.y[i];
      // Slabs lifted away must not darken the open one.
      const casts = state.layer < 0 || i >= state.layer;
      if (meshes[i][0].castShadow !== casts) meshes[i].forEach((m) => (m.castShadow = casts));
    });
    current.look += (target.look - current.look) * k;
    current.tall += (target.tall - current.tall) * k;
    current.tiltY += ((still ? 0 : pointer.x * 0.35) - current.tiltY) * k;
    current.tiltX += ((still ? 0 : pointer.y * 0.08) - current.tiltX) * k;
    machine.rotation.set(current.tiltX, current.tiltY, 0);
    floor.position.y = layers[5].position.y - THICKNESS - 0.16;

    messages.forEach((m) => {
      m.mesh.position.x = m.start + ((m.offset + time * m.speed) % 1) * m.length;
    });
    moveBall(dt, still);

    sun.position.set(-3.2, current.look + 14, 3.6);
    sun.target.position.set(0, current.look, 0);
    frame();
    renderer.render(scene, camera);
  });

  return function dispose() {
    renderer.setAnimationLoop(null);
    removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointermove", onHover);
    canvas.removeEventListener("click", onClick);
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    });
    environment.dispose();
    pmrem.dispose();
    renderer.dispose();
  };
}

/** A square plate with rounded corners and a soft edge, centred on its own origin. */
function plateGeometry() {
  const a = WIDTH / 2 - 0.05;
  const r = 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-a + r, -a);
  shape.lineTo(a - r, -a);
  shape.absarc(a - r, -a + r, r, -Math.PI / 2, 0);
  shape.lineTo(a, a - r);
  shape.absarc(a - r, a - r, r, 0, Math.PI / 2);
  shape.lineTo(-a + r, a);
  shape.absarc(-a + r, a - r, r, Math.PI / 2, Math.PI);
  shape.lineTo(-a, -a + r);
  shape.absarc(-a + r, -a + r, r, Math.PI, Math.PI * 1.5);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: THICKNESS - 0.1,
    bevelSize: 0.05,
    bevelThickness: 0.05,
    bevelSegments: 5,
    curveSegments: 20,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, -THICKNESS / 2 + 0.05, 0);
  return geometry;
}
