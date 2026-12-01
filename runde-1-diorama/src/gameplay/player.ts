import { MathUtils, Vector3 } from 'three';
import type { Ctx } from '../core/types';
import { buildSanta } from '../world';
import { createFootprints } from './footprints';
import { onIce } from './pond';

const LOOK_TURN = .0018; // rad/px, für beide Pointer-Lock-Achsen

export function createPlayer(ctx: Ctx) {
  const { player, layout, state, events, camera, input, collision } = ctx;
  const santa = buildSanta(), footprints = createFootprints(ctx);
  ctx.scene.add(santa.root);
  player.object = santa.root;
  const forward = new Vector3();
  const up = new Vector3(0, 1, 0);
  const movement = new Vector3(), velocity = new Vector3();
  const eye = new Vector3();
  const target = new Vector3();
  const behind = new Vector3();
  let pitch = -.15, vy = 0, step = 0, skid = 0;
  function place(position: Vector3, yaw = 0) {
    player.position.copy(position); player.yaw = yaw; pitch = -.15; vy = 0; step = skid = 0; velocity.set(0, 0, 0);
  }
  events.on('state:change', ({ to, from }) => {
    ctx.scene.userData.figureIndoor = (to === 'pause' ? from : to) === 'interior';
    santa.root.visible = to === 'village' || to === 'interior' || (to === 'pause' && (from === 'village' || from === 'interior'));
    if (to === 'flyin') {
      const start = layout.PLAYER_START;
      place(new Vector3(start.x, collision.groundHeight(start.x, start.z), start.z), start.rotY);
      state.data.view = 'third';
    }
  });
  function cameraPose(position: Vector3, lookAt: Vector3) {
    const { yaw } = player;
    forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    eye.copy(player.position).add(new Vector3(0, 1.65, 0));
    lookAt.copy(eye).add(new Vector3(forward.x * Math.cos(pitch), Math.sin(pitch), forward.z * Math.cos(pitch)).multiplyScalar(5));
    position.copy(eye);
    if (state.data.view === 'third') {
      const distance = state.current === 'interior' ? 2.2 : 5;
      position.addScaledVector(forward, -distance);
      position.y -= Math.sin(pitch) * distance;
      // Probe the camera boom, not just its end, to stay in front of walls.
      for (let k = 1; k <= 12; k++) {
        behind.lerpVectors(eye, position, k / 12);
        const x = behind.x, z = behind.z;
        collision.resolve(behind, .18, .2);
        if (behind.x !== x || behind.z !== z) { position.lerpVectors(eye, position, (k - 1) / 12); break; }
      }
      position.y = Math.max(position.y, collision.groundHeight(position.x, position.z) + .25);
      if (state.current === 'interior') position.y = Math.min(position.y, layout.INTERIOR_Y + 3.7);
    }
  }
  return {
    place,
    cameraPose,
    update(dt: number, t: number) {
      if (state.current !== 'village' && state.current !== 'interior') return;
      const { position: pos } = player;
      const mouse = input.mouseDelta();
      const inRoom = state.current === 'interior';
      player.yaw -= mouse.x * LOOK_TURN;
      pitch = MathUtils.clamp(pitch - mouse.y * LOOK_TURN, -1.2, 1.15);
      if (input.pressed('view')) state.data.view = state.data.view === 'first' ? 'third' : 'first';
      const z = Number(input.down('forward')) - Number(input.down('back'));
      const x = Number(input.down('right')) - Number(input.down('left'));
      const speed = input.down('run') ? 9 : 5;
      movement.set(x, 0, -z).normalize().applyAxisAngle(up, player.yaw);
      const startX = pos.x, startZ = pos.z;
      const icy = !inRoom && onIce(ctx, startX, startZ);
      movement.multiplyScalar(speed);
      if (icy) {
        velocity.lerp(movement, 1 - Math.exp(-(x || z ? 4.5 : 1.65) * dt));
        if (!x && !z && velocity.lengthSq() < .18 ** 2) velocity.set(0, 0, 0);
      } else velocity.copy(movement);
      pos.addScaledVector(velocity, dt);
      if (!inRoom) {
        const r = Math.hypot(pos.x, pos.z);
        if (r > layout.WALK_RADIUS - 1) {
          const fraction = MathUtils.damp(r, layout.WALK_RADIUS - 1, 10, dt) / r;
          pos.x *= fraction; pos.z *= fraction;
        }
      }
      const ground = collision.groundHeight(pos.x, pos.z);
      if (pos.y <= ground + .005 && input.pressed('jump')) vy = inRoom ? 3.7 : 5.2;
      vy -= 13 * dt;
      pos.y = Math.max(ground, pos.y + vy * dt);
      if (pos.y === ground) vy = 0;
      const intendedX = pos.x, intendedZ = pos.z;
      collision.resolve(pos, .36, 1.8);
      if (icy) {
        if (pos.x !== intendedX) velocity.x = 0;
        if (pos.z !== intendedZ) velocity.z = 0;
      }
      const pace = Math.hypot(pos.x - startX, pos.z - startZ) / Math.max(dt, .001);
      if (pos.y === ground && pace > 1) {
        step += pace * dt;
        if (step > 1.65) {
          step -= 1.65;
          const onPond = onIce(ctx, pos.x, pos.z);
          ctx.audio.sfx(inRoom || onPond ? 'step' : 'step_snow', { at: pos, pitch: onPond ? 1.4 : 1 });
          if (!inRoom && !onPond && Math.hypot(pos.x - layout.PLAZA.x, pos.z - layout.PLAZA.z) > layout.PLAZA.radius) {
            footprints.stamp(pos, Math.atan2(velocity.x, velocity.z));
          }
        }
      }
      santa.root.position.copy(pos);
      skid = MathUtils.damp(skid, icy && pace > .6 ? Math.sin(t * 4) * .22 : 0, 8, dt);
      santa.root.rotation.y = (pace > .6 ? Math.atan2(velocity.x, velocity.z) : player.yaw + Math.PI) + skid;
      santa.root.visible = state.data.view === 'third';
      const mode = pos.y > ground ? 'jump' : pace > 6 ? 'run' : pace > .6 ? 'walk' : 'idle';
      santa.animate(mode, Math.min(pace / 9, 1), t);
      // Graybox-Körper zeigt auch mit der derzeitigen Idle-only-Weltanimation den Schritt.
      santa.root.position.y += mode === 'run' || mode === 'walk' ? Math.abs(Math.sin(t * (mode === 'run' ? 14 : 9))) * .12 : 0;
      cameraPose(camera.position, target);
      camera.rotation.z = 0;
      camera.lookAt(target);
    },
  };
}
