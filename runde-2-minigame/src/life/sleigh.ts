import * as T from 'three';
import { WINDOW } from '../config/layout';
import type { Ctx, World } from '../core/types';
import { sleighModel } from './sleigh-model';

const FIRST_FLIGHT = 6;
const DURATION = 7;
const [wx, wy, wz] = WINDOW.center;
const speed = .37;
const startX = wx - WINDOW.width / 2 - .81;
const TAU = 2 * Math.PI;

function glitter(root: T.Group) {
  const dust = new T.InstancedMesh(new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({ color: 0xffe6af, toneMapped: false }), 22);
  dust.name = 'nikolaus-glitzerschweif';
  dust.instanceMatrix.setUsage(T.DynamicDrawUsage);
  dust.frustumCulled = false;
  root.add(dust);
  const spark = new T.Object3D();
  return (age: number) => {
    for (let i = 0; i < dust.count; i++) {
      const p = (i / dust.count + age * .73) % 1;
      const phase = i * 2.39996;
      spark.position.set(-.19 - p * .50, -.12 + .085 * p * Math.sin(phase) - .14 * p ** 2,
        .12 * p * Math.cos(phase));
      spark.rotation.set(phase, age * 2, phase + age * 3);
      spark.scale.setScalar((.005 + .005 * Math.sin(phase + age * 8) ** 2) * (1 - p) * Math.min(1, age * 3));
      spark.updateMatrix();
      dust.setMatrixAt(i, spark.matrix);
    }
    dust.instanceMatrix.needsUpdate = true;
  };
}

export function createSleigh(ctx: Ctx, _world: World): void {
  const { root, arm, deer } = sleighModel();
  root.visible = false;
  ctx.scene.add(root);
  const dust = glitter(root);

  // Eigenes Glas-Feedback und Raycast-Fläche; der World-Fensterrahmen bleibt unverändert.
  const glassMaterial = new T.MeshBasicMaterial({ color: 0xc3deff, transparent: true,
    opacity: 0, depthWrite: false, toneMapped: false });
  const glass = new T.Mesh(new T.PlaneGeometry(WINDOW.width - .13, WINDOW.height - .13), glassMaterial);
  glass.position.set(wx, wy, wz - .07);
  glass.name = 'nikolaus-fensterziel';
  glass.visible = false; // Raycaster prüft die Geometrie auch ohne Rendering.
  ctx.scene.add(glass);

  let now = 0, next = FIRST_FLIGHT, takeoff: number | null = null;
  let waveAt: number | null = null, hovered = false;
  let lastInput = 0, hintAllowed = matchMedia('(pointer: coarse)').matches;
  ctx.canvas.addEventListener('pointerdown', e => {
    lastInput = now;
    hintAllowed = e.pointerType === 'touch';
  });
  const inRoom = () => ctx.state.current === 'room';
  const summon = () => {
    if (!inRoom()) return;
    takeoff ??= now;
    waveAt = now;
  };
  ctx.picker.register({
    id: 'window', object: glass, priority: 0, enabled: inRoom,
    hover: on => { hovered = on; },
    tap: () => { summon(); ctx.events.emit('room:tap', { id: 'window' }); },
  });
  ctx.events.on('state:change', ({ to }) => {
    hovered = false;
    if (to === 'room') lastInput = now;
  });
  Object.assign(window, { __R2_LIFE__: { sleighNow: summon } });

  ctx.onFrame((_, t) => {
    now = t;
    const room = inRoom();
    const hint = t - lastInput - 8;
    glassMaterial.opacity = !room ? 0 : hovered ? .12
      : hintAllowed && hint > 0 && hint < 1.25 ? .09 * Math.sin(Math.PI * hint / 1.25) ** 2 : 0;
    glass.visible = glassMaterial.opacity > 0;
    if (takeoff === null && t >= next && room) takeoff = t;
    if (takeoff === null || t - takeoff >= DURATION) {
      if (takeoff !== null) next = Math.max(t, takeoff + 35 + Math.random() * 15);
      takeoff = null;
      waveAt = null;
      root.visible = false;
      return;
    }

    const age = t - takeoff;
    root.visible = true;
    const p = age / DURATION;
    // Der World-Himmel ist eine opake Kulisse direkt hinter dem Fenster. Einen
    // virtuellen Flug bei z≈−7 daher perspektivisch vor diese Kulisse projizieren.
    // Bezugspunkt ist die Fensterlaibung, damit die Bahn auch links im Hochformat liegt.
    const home = ctx.rig.home.position;
    const z = wz - (.64 + .07 * Math.cos(p * Math.PI));
    const projection = (home.z - z) / (home.z - wz);
    const x = startX + speed * age;
    const y = wy + .343 + .13 * Math.sin(Math.PI * p) + .014 * Math.sin(age * 3);
    root.position.set(home.x + (x - home.x) * projection, home.y + (y - home.y) * projection, z);
    root.scale.setScalar(projection);
    root.rotation.z = .045 * Math.cos(Math.PI * p);

    const salute = waveAt === null ? 0 : Math.min(1, (t - waveAt) * 5, (DURATION - age) * 4);
    arm.rotation.z = -.45 + salute * (1.84 + .33 * Math.sin((t - (waveAt ?? t)) * 11));
    for (const [i, { animal, legs }] of deer.entries()) {
      const stride = age * TAU * 1.65 + i * 2.1;
      animal.rotation.z = .12 * Math.sin(stride);
      animal.position.y = .013 + .019 * Math.cos(stride);
      for (let j = 0; j < legs.length; j++) legs[j].rotation.z = .48 * Math.sin(stride + j * 1.55);
    }
    dust(age);
  });
}
