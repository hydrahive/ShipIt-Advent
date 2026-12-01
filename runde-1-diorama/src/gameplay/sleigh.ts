import { MathUtils, Vector3 } from 'three';
import type { Built, Ctx } from '../core/types';
import { buildSleigh } from '../world';

// Maus nach oben hebt die Nase, wie beim Blick zu Fuß. Auf true für Sim-Steuerung.
const INVERT_MOUSE_Y = false;
const MAX_PITCH = MathUtils.degToRad(35);
const MAX_SPEED = 26;

export function createSleigh(ctx: Ctx, village: Built, place: (p: Vector3, yaw?: number) => void) {
  const { state, layout, villageRoot, player, camera, collision, events, audio, input, interact, hud } = ctx;
  const home = village.anchors?.sleigh;
  if (!home || !ctx.features.sleigh) return { update(_dt: number, _t: number) {} };
  const cart = buildSleigh(), root = cart.root;
  const homeYaw = Math.atan2(home.x, home.z);
  const seat = cart.anchors?.seat ?? new Vector3(0, 2.2, 0);
  const center = new Vector3().copy(layout.GLOBE_CENTER);
  const heading = new Vector3(), radial = new Vector3(), normal = new Vector3(), aim = new Vector3();
  const candidate = new Vector3(), drop = new Vector3();
  let yaw = homeYaw, pitch = 0, pitchTarget = 0, roll = 0, speed = 0, vy = 0, bell = 0;
  let deflecting = false;
  const grounded = () => root.position.y <= collision.groundHeight(root.position.x, root.position.z) + .025;
  const canExit = () => grounded() && speed <= 2.5;
  function reset() {
    root.position.copy(home!); yaw = homeYaw; root.rotation.set(0, yaw + Math.PI, 0);
    pitch = pitchTarget = 0; speed = vy = roll = bell = 0; deflecting = false;
  }
  reset(); villageRoot.add(root);
  interact.register({ id: 'sleigh', position: () => root.position, radius: 3,
    label: 'Schlitten besteigen', enabled: () => state.current === 'village', onInteract() {
      player.position.copy(root.position);
      if (state.go('sleigh')) {
        events.emit('sleigh:enter', {}); events.emit('location:change', { location: 'sleigh' });
        audio.sfx('sleighbells');
      }
    } });
  interact.register({ id: 'sleigh:exit', position: () => player.position, radius: 1,
    label: () => canExit() ? 'Schlitten verlassen' : 'Zum Aussteigen landen (C/Strg) und bremsen (S)',
    enabled: () => state.current === 'sleigh', onInteract() {
      if (!canExit()) { hud.toast('Erst landen und abbremsen.'); return; }
      speed = vy = roll = 0;
      drop.copy(root.position).add(new Vector3(Math.cos(yaw) * 2.3, 0, -Math.sin(yaw) * 2.3));
      const radius = Math.hypot(drop.x, drop.z);
      if (radius > layout.WALK_RADIUS - 1) { drop.x *= (layout.WALK_RADIUS - 1) / radius; drop.z *= (layout.WALK_RADIUS - 1) / radius; }
      drop.y = collision.groundHeight(drop.x, drop.z); collision.resolve(drop, .36, 1.8);
      place(drop, yaw); state.go('village'); events.emit('sleigh:exit', {}); audio.sfx('sleighbells');
    } });
  events.on('state:change', ({ to, from }) => {
    if (to === 'desk') reset();
    if (from === 'sleigh' && to !== 'pause' || to === 'flyout') audio.setWind(0);
  });
  return {
    update(dt: number, t: number) {
      if (state.current !== 'sleigh') return;
      const look = input.mouseDelta();
      const turn = MathUtils.clamp(look.x * .0032, -.8, .8);
      yaw -= turn;
      const mousePitch = look.y * .0024 * (INVERT_MOUSE_Y ? 1 : -1);
      pitchTarget = MathUtils.clamp(pitchTarget + mousePitch, -MAX_PITCH, MAX_PITCH);
      pitch = MathUtils.damp(pitch, pitchTarget, 7, dt);
      const throttle = Number(input.down('forward')) - Number(input.down('back'));
      speed = MathUtils.clamp(speed + throttle * (throttle < 0 ? 21 : 12) * dt, 0, MAX_SPEED);
      if (grounded() && throttle <= 0) speed = MathUtils.damp(speed, 0, 3.6, dt);
      const vertical = Number(input.down('jump')) - Number(input.down('descend'));
      const lift = .052 * speed;
      const assist = vertical * (vertical < 0 ? 10 : 8);
      vy = MathUtils.damp(vy, Math.sin(pitch) * speed + lift + assist, 5, dt);
      heading.set(-Math.sin(yaw), 0, -Math.cos(yaw));
      candidate.copy(root.position).addScaledVector(heading, Math.cos(pitch) * speed * dt);
      const ground = collision.groundHeight(candidate.x, candidate.z);
      candidate.y = Math.max(ground, candidate.y + vy * dt);
      if (candidate.y === ground && vy < 0) vy = 0;
      radial.copy(candidate).sub(center);
      const r = radial.length();
      const limit = layout.FLY_RADIUS;
      if (r > limit - 2.5) {
        normal.set(radial.x, 0, radial.z).normalize();
        const outward = heading.dot(normal);
        if (outward > .02 && speed > .1) {
          heading.addScaledVector(normal, -outward * Math.min(1.7, 12 * dt * MathUtils.smoothstep(r, limit - 2.5, limit))).normalize();
          // Bei frontalem Kontakt eine feste Kurvenrichtung statt Stillstand wählen.
          if (heading.dot(normal) > .85) heading.applyAxisAngle(new Vector3(0, 1, 0), 2.6 * dt);
          yaw = Math.atan2(-heading.x, -heading.z);
          if (!deflecting) { deflecting = true; state.data.flags.sleighDeflections = Number(state.data.flags.sleighDeflections ?? 0) + 1; }
        }
        if (r > limit) {
          candidate.copy(center).addScaledVector(radial, limit / r);
          if (candidate.y < ground) {
            candidate.y = ground;
            const maxXZ = Math.sqrt(limit ** 2 - (ground - center.y) ** 2);
            normal.set(candidate.x - center.x, 0, candidate.z - center.z).normalize();
            candidate.x = center.x + normal.x * maxXZ; candidate.z = center.z + normal.z * maxXZ;
          }
        }
      } else deflecting = false;
      const x = candidate.x, z = candidate.z;
      collision.resolve(candidate, 1, 1.6);
      if (Math.hypot(candidate.x - x, candidate.z - z) > .001) {
        // Über einem Hindernis schweben, falls beim Sinken ein Sprung zur Seite nötig wäre.
        if (vy < 0 && candidate.y > ground) candidate.copy(root.position);
        else speed *= .42;
      }
      root.position.copy(candidate);
      roll = MathUtils.damp(roll, (MathUtils.clamp(turn / Math.max(dt, .01) * .10, -.43, .43) + (deflecting ? .16 : 0)) * Math.min(speed / 5, 1), 5, dt);
      root.rotation.set(-pitch * .5, yaw + Math.PI, roll, 'YXZ');
      player.position.copy(root.position); player.yaw = yaw;
      cart.setRun(Math.max(speed / MAX_SPEED, grounded() ? 0 : .3), t);
      root.updateWorldMatrix(true, false);
      camera.position.copy(seat); root.localToWorld(camera.position);
      aim.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
      camera.lookAt(aim.add(camera.position)); camera.rotateZ(-roll * .65);
      audio.setWind(speed / MAX_SPEED);
      bell -= dt;
      if (speed > 5 && bell <= 0) { bell = 1.6; audio.sfx('sleighbells', { volume: .4 }); }
    },
  };
}
