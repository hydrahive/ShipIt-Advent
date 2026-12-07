// Lead-Gerüst Runde 2: Renderer, Loop, Zustand, Picker, Kamera-Rig, Verdrahtung.
// Inhalte kommen aus world/ (World), transition/ (UI/FX), games/ (Gameplay), life/ (Leben im Raum).
import * as THREE from 'three';
import { createAudio } from '../audio';
import { bindAudio } from '../audio/bind';
import { FEATURES } from '../config/features';
import { CAMERA_HOME, CAMERA_PORTRAIT } from '../config/layout';
import { games } from '../games/registry';
import { createProgress } from '../games/common/progress';
import { createTransition } from '../transition';
import { createWorld } from '../world';
import { createLife } from '../life';
import { mountUi } from '../ui';
import { createEvents } from './events';
import { createPicker } from './picker';
import { createQuality } from './quality';
import { createRig } from './rig';
import { createState } from './state';
import type { Ctx, GameId } from './types';

export function startApp(parent: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(innerWidth, innerHeight);
  renderer.info.autoReset = false;   // T5: info zählt alle Pässe eines Frames (Reset im Loop)
  parent.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CAMERA_HOME.fov, innerWidth / innerHeight, 0.05, 200);
  const events = createEvents();
  const frames = new Set<(dt: number, t: number) => void>();
  const onFrame = (fn: (dt: number, t: number) => void) => { frames.add(fn); return () => { frames.delete(fn); }; };
  const home = { position: new THREE.Vector3(...CAMERA_HOME.position), target: new THREE.Vector3(...CAMERA_HOME.target), fov: CAMERA_HOME.fov };
  let renderPass: ((dt: number) => void) | null = null;
  const ctx: Ctx = {
    renderer, scene, camera, canvas: renderer.domElement, events,
    quality: createQuality(renderer, events),
    audio: createAudio(),
    picker: createPicker(renderer.domElement, camera, events),
    rig: createRig(camera, home, fn => onFrame(fn)),
    state: createState(events),
    onFrame,
    setRenderPass(fn) { renderPass = fn; },
  };

  const world = createWorld(ctx);
  const progress = createProgress();
  const transition = createTransition(ctx, world);
  createLife(ctx, world);
  bindAudio(ctx);
  mountUi(ctx);
  for (const present of world.presents) {
    present.setStar(progress.done(present.id));
    ctx.picker.register({
      id: present.id, object: present.root, priority: 10,
      enabled: () => ctx.state.current === 'room' && FEATURES[present.id],
      hover: on => present.setGlow(on ? 1 : 0),
      tap: () => void openGame(present.id),
    });
  }

  async function openGame(id: GameId) {
    const def = games[id];
    const present = world.presents.find(p => p.id === id);
    if (!def || !present || ctx.state.current !== 'room') return;
    unlockAudio();
    events.emit('present:open', { id });
    await transition.open(present, def, {
      audio: ctx.audio,
      win: result => {
        const before = allDone();
        progress.record(id, result); present.setStar(true); events.emit('game:win', { id, result });
        if (!before && allDone()) finalePending = true;   // G7: letztes Päckchen gerade erledigt
      },
      best: () => progress.best(id),
      close: () => void closeGame(),
      candle: (index, ms) => world.candles[index]?.flash?.(ms),
    });
  }
  async function closeGame() {
    await transition.close();
    if (finalePending) { finalePending = false; events.emit('finale:start', {}); }
  }
  // G7 Finale: wenn alle aktiven Päckchen einen Stern haben, nach Rückkehr in den Raum (einmal je Erfüllung).
  let finalePending = false;
  function allDone() { return world.presents.every(p => !FEATURES[p.id] || progress.done(p.id)); }

  let audioReady: Promise<void> | undefined;
  function unlockAudio() { audioReady ??= ctx.audio.unlock().catch(() => { audioReady = undefined; }); }
  parent.addEventListener('pointerdown', unlockAudio);
  addEventListener('keydown', event => { if (event.code === 'Escape' && ctx.state.current === 'game') void closeGame(); });
  const homeFor = (aspect: number) => {
    const c = aspect < 0.8 ? CAMERA_PORTRAIT : CAMERA_HOME;
    return { position: new THREE.Vector3(...c.position), target: new THREE.Vector3(...c.target), fov: c.fov };
  };
  function fit() {
    camera.aspect = innerWidth / innerHeight;
    renderer.setSize(innerWidth, innerHeight);
    ctx.rig.setHome(homeFor(camera.aspect));
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', fit);
  fit();

  ctx.state.go('room');
  const clock = new THREE.Clock();
  const gl = renderer.getContext() as WebGL2RenderingContext; // Three r187 setzt WebGL 2 voraus.
  let pendingFrame: WebGLSync | null = null;
  renderer.domElement.addEventListener('webglcontextlost', () => { pendingFrame = null; });
  const animate = () => {
    const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
    world.update(dt, t);
    for (const fn of frames) fn(dt, t);
    // Auf schwachen Renderern den Browser nicht mit weiteren Frames blockieren.
    // Eingaben, Uhr und Animationen laufen unabhängig vom Rückstau weiter.
    if (pendingFrame) {
      if (gl.clientWaitSync(pendingFrame, 0, 0) === gl.TIMEOUT_EXPIRED) return;
      gl.deleteSync(pendingFrame); pendingFrame = null;
    }
    renderer.info.reset();
    if (renderPass) renderPass(dt); else renderer.render(scene, camera);
    if (ctx.quality.level === 'low' && !gl.isContextLost()) {
      pendingFrame = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
    }
  };
  // Initiale Texturen und das Browser-load-Ereignis nicht mit dem ersten
  // teuren WebGL-/Schattenpass konkurrieren lassen.
  if (document.readyState === 'complete') renderer.setAnimationLoop(animate);
  else addEventListener('load', () => renderer.setAnimationLoop(animate), { once: true });

  // Test-/QA-Hooks (gpu-page.mjs erwartet __SHIPIT_TUNE__.renderer)
  Object.assign(window, { __SHIPIT_TUNE__: { renderer, scene, camera }, __R2__: { ctx, world, open: openGame, close: closeGame, progress, finale: () => events.emit('finale:start', {}) } });
  return ctx;
}
