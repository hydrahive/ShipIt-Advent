import { MathUtils, Vector3 } from 'three';
import type { Object3D } from 'three';
import type { createCabinCamera } from './cabin-camera';
import type { Ctx } from '../core/types';

const FLIGHT_SECONDS = 3.5;

export function createDesk(ctx: Ctx, shaking: Object3D, playerPose: (pos: Vector3, aim: Vector3) => void, cabin?: ReturnType<typeof createCabinCamera>) {
  const { camera, layout, state, events, input, audio, hud } = ctx;
  const center = new Vector3().copy(layout.GLOBE_CENTER);
  const deskBase = new Vector3().copy(layout.DESK_CAMERA.position);
  const deskAim = new Vector3().copy(layout.DESK_CAMERA.target);
  deskBase.y += layout.DESK_FRAME_OFFSET_Y; deskAim.y += layout.DESK_FRAME_OFFSET_Y;
  const start = new Vector3(), end = new Vector3(), startAim = new Vector3(), endAim = new Vector3();
  const aim = new Vector3(), parallax = new Vector3();
  let elapsed = 0, crossed = false, rotation = 0, spring = 0;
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
      camera.getWorldDirection(startAim).multiplyScalar(5).add(start);
      if (to === 'flyin') {
        if (!cabin) startAim.copy(deskAim);
        else camera.getWorldDirection(startAim).multiplyScalar(camera.position.distanceTo(center)).add(start);
        playerPose(end, endAim);
      }
      else {
        if (start.y < -40) start.set(0, 3, 17);
        if (cabin) cabin.pose(end, endAim);
        else { end.copy(deskBase); endAim.copy(deskAim); }
      }
    }
    if (to === 'desk') { audio.setLowpass(0); audio.ambience('none'); }
  });
  function flight(dt: number) {
    const entering = state.current === 'flyin';
    elapsed = Math.min(FLIGHT_SECONDS, elapsed + dt);
    const p = elapsed / FLIGHT_SECONDS;
    const distance = (u: number) => (1 - Math.exp(-3.3 * u)) / (1 - Math.exp(-3.3));
    camera.position.lerpVectors(start, end, entering ? distance(p) : 1 - distance(1 - p));
    const nearVillage = entering ? p : 1 - p;
    const aimMix = MathUtils.smoothstep(p, .25, 1);
    aim.lerpVectors(startAim, endAim, aimMix);
    camera.rotation.z = 0; camera.lookAt(aim);
    clips(MathUtils.lerp(layout.DESK_NEAR, .075, nearVillage), MathUtils.lerp(layout.DESK_FAR, layout.VILLAGE_FAR, nearVillage), MathUtils.lerp(layout.DESK_CAMERA.fov, 64, nearVillage));
    const inside = camera.position.distanceTo(center) <= layout.GLOBE_RADIUS;
    if (!crossed && inside === entering) { crossed = true; hud.flash(); audio.sfx('whoosh'); }
    audio.setLowpass(nearVillage * .82);
    audio.ambience('village', MathUtils.smoothstep(nearVillage, .26, 1) * .75);
    if (p === 1) state.go(entering ? 'village' : 'desk');
  }
  return {
    skipFlyin() { if (state.current === 'flyin') { elapsed = FLIGHT_SECONDS; flight(0); } },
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
      clips(layout.DESK_NEAR, layout.DESK_FAR, layout.DESK_CAMERA.fov);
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
