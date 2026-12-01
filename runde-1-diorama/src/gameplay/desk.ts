import { MathUtils, Vector3 } from 'three';
import type { Object3D } from 'three';
import type { createCabinCamera } from './cabin-camera';
import type { Ctx } from '../core/types';

const LEGACY_SECONDS = 3.5;
const LENS_SECONDS = 4.5;
const GLASS_TIME = .61;

// Zwei monotone Hermite-Segmente mit übereinstimmender, bewusst kleiner Geschwindigkeit an der Glaswand.
function lensDistance(time: number, glass: number) {
  const speed = Math.min(.25, 2 * glass / GLASS_TIME, 2 * (1 - glass) / (1 - GLASS_TIME));
  if (time <= GLASS_TIME) {
    const u = time / GLASS_TIME;
    return glass * u * u * (3 - 2 * u) + speed * GLASS_TIME * u * u * (u - 1);
  }
  const u = (time - GLASS_TIME) / (1 - GLASS_TIME);
  return glass + (1 - glass) * u * u * (3 - 2 * u) + speed * (1 - GLASS_TIME) * u * (1 - u) ** 2;
}

export function createDesk(ctx: Ctx, shaking: Object3D, playerPose: (pos: Vector3, aim: Vector3) => void, cabin?: ReturnType<typeof createCabinCamera>) {
  const { camera, layout, state, events, input, audio, hud } = ctx;
  const center = new Vector3().copy(layout.GLOBE_CENTER);
  const deskBase = new Vector3().copy(layout.DESK_CAMERA.position);
  const deskAim = new Vector3().copy(layout.DESK_CAMERA.target);
  deskBase.y += layout.DESK_FRAME_OFFSET_Y; deskAim.y += layout.DESK_FRAME_OFFSET_Y;
  const start = new Vector3(), end = new Vector3(), startAim = new Vector3(), endAim = new Vector3();
  const aim = new Vector3(), parallax = new Vector3();
  const outer = new Vector3(), ray = new Vector3();
  const seconds = () => ctx.features.transition ? LENS_SECONDS : LEGACY_SECONDS;
  const startView = new Vector3();
  let wall = .72, elapsed = 0, crossed = false, rotation = 0, spring = 0;
  function findWall(entering: boolean) {
    outer.copy(entering ? start : end).sub(center);
    ray.copy(entering ? end : start).sub(entering ? start : end);
    const a = ray.lengthSq(), b = ray.dot(outer), c = outer.lengthSq() - layout.GLOBE_RADIUS ** 2;
    const discriminant = b * b - a * c;
    return a > 0 && discriminant > 0 ? MathUtils.clamp((-b - Math.sqrt(discriminant)) / a, .01, .99) : .72;
  }
  const clips = (near: number, far: number, fov: number) => {
    camera.near = near; camera.far = far; camera.fov = fov; camera.updateProjectionMatrix();
  };
  events.on('shake', ({ strength }) => {
    if (state.current !== 'desk') return;
    spring += Math.min(strength, 2) * 1.65;
    audio.sfx('glass'); audio.sfx('chime');
  });
  events.on('state:change', ({ to }) => {
    if (to === 'flyin' || to === 'flyout') {
      spring = rotation = 0; shaking.rotation.set(0, 0, 0);
      elapsed = 0; crossed = false;
      start.copy(camera.position);
      camera.getWorldDirection(startView);
      startAim.copy(startView).multiplyScalar(5).add(start);
      if (to === 'flyin') {
        // Camera motion belongs to the flight as soon as it starts. In the cabin,
        // never carry an unfinished mouse turn (or a glance at the fireplace) into it.
        startAim.copy(cabin ? center : deskAim);
        playerPose(end, endAim);
      }
      else {
        if (start.y < -40) start.set(0, 3, 17);
        if (cabin) cabin.pose(end, endAim);
        else { end.copy(deskBase); endAim.copy(deskAim); }
      }
      if (ctx.features.transition) wall = findWall(to === 'flyin');
    }
    if (to === 'desk') { audio.setLowpass(0); audio.ambience('none'); }
  });
  function flight(dt: number) {
    const entering = state.current === 'flyin';
    elapsed = Math.min(seconds(), elapsed + dt);
    const p = elapsed / seconds();
    const distance = (u: number) => (1 - Math.exp(-3.3 * u)) / (1 - Math.exp(-3.3));
    const travel = ctx.features.transition ? (entering ? lensDistance(p, wall) : 1 - lensDistance(1 - p, wall))
      : entering ? distance(p) : 1 - distance(1 - p);
    camera.position.lerpVectors(start, end, travel);
    const spatialProgress = entering ? travel : 1 - travel;
    // Optik wie beim Altflug an den Ort binden, nicht an die neue, langsamere Uhr.
    const nearVillage = ctx.features.transition
      ? -Math.log1p(-spatialProgress * (1 - Math.exp(-3.3))) / 3.3
      : entering ? p : 1 - p;
    const aimMix = MathUtils.smoothstep(entering ? nearVillage : 1 - nearVillage, .25, 1);
    aim.lerpVectors(startAim, endAim, aimMix);
    if (ctx.features.transition && !cabin) {
      const into = nearVillage;
      const reframe = MathUtils.smoothstep(into, 0, .35) * (1 - MathUtils.smoothstep(into, .63, .93));
      aim.lerp(center, reframe);
    }
    camera.rotation.z = 0; camera.lookAt(aim);
    clips(MathUtils.lerp(layout.DESK_NEAR, .075, nearVillage), MathUtils.lerp(layout.DESK_FAR, layout.VILLAGE_FAR, nearVillage), MathUtils.lerp(layout.DESK_CAMERA.fov, 64, nearVillage));
    const inside = camera.position.distanceTo(center) <= layout.GLOBE_RADIUS;
    if (!crossed && inside === entering) {
      crossed = true;
      if (!ctx.features.transition) hud.flash();
      else if (!ctx.features.postfx || ctx.quality.level === 'low') hud.flash('rgba(172, 208, 235, .27)', 290);
      audio.sfx('whoosh');
    }
    const radial = camera.position.distanceTo(center) / layout.GLOBE_RADIUS;
    audio.setLowpass(ctx.features.transition
      ? .82 * MathUtils.smoothstep(radial, .48, 1) * (1 - MathUtils.smoothstep(radial, 1, 2.45))
      : nearVillage * .82);
    // Der Bogen gehört zur Fahrt; nach dem letzten Tick den Filter sicher öffnen.
    if (p === 1 && ctx.features.transition) audio.setLowpass(0);
    audio.ambience('village', MathUtils.smoothstep(nearVillage, .26, 1) * .75);
    if (p === 1) state.go(entering ? 'village' : 'desk');
  }
  return {
    debugFlight() {
      return { elapsed, seconds: seconds(), wall, start: start.toArray(), end: end.toArray(),
        startView: startView.toArray(), startAim: startAim.toArray() };
    },
    skipFlyin() { if (state.current === 'flyin') { elapsed = seconds(); flight(0); } },
    update(dt: number, t: number) {
      if (state.current === 'flyin' || state.current === 'flyout') { flight(dt); return; }
      if (state.current !== 'desk') return;
      if (cabin) cabin.update(dt, t);
      else {
        parallax.x = MathUtils.damp(parallax.x, input.pointer.x, 4, dt);
        parallax.y = MathUtils.damp(parallax.y, input.pointer.y, 4, dt);
        const angle = Math.sin(t * .22) * .22 + parallax.x * .12;
        camera.position.set(deskBase.x + Math.sin(angle) * deskBase.z, deskBase.y + parallax.y * 17 * layout.DESK_UNITS_SCALE, Math.cos(angle) * deskBase.z);
        camera.lookAt(aim.copy(deskAim).addScaledVector(parallax, 5 * layout.DESK_UNITS_SCALE));
      }
      // Das Hüttenfenster zeigt echtes Gelände und eine 30-m-Himmelskuppel.
      // Die alte Zimmer-Ferne entspricht nur acht Metern im Hüttenmaßstab.
      clips(layout.DESK_NEAR, cabin ? 34 * layout.DESK_SCALE : layout.DESK_FAR, layout.DESK_CAMERA.fov);
      // Federdämpfung (Lead #029): semi-implizit in Teilschritten ≤ 1/120 s. Vorher explizites Euler mit
      // ungedeckeltem realDt → bei < ~15 FPS instabil (Kugel drehte bis 2·10^5 rad, gemessen unter SwiftShader).
      const steps = Math.min(8, Math.max(1, Math.ceil(Math.min(dt, .1) * 120)));
      const h = Math.min(dt, .1) / steps;
      for (let i = 0; i < steps; i++) {
        spring += (-rotation * 68 - spring * 4.2) * h;
        rotation += spring * h;
      }
      shaking.rotation.set(rotation * .38, 0, rotation);
    },
  };
}
