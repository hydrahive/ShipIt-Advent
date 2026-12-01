import { Euler, MathUtils, Vector3 } from 'three';
import type { Object3D } from 'three';
import type { Ctx } from '../core/types';

const rotation = { min: MathUtils.degToRad(-55), max: MathUtils.degToRad(35) };
const TURN = .0028, DRAG_THRESHOLD = 5, LOOK_DAMPING = 6.5;

export function createCabinCamera(ctx: Ctx, frame: Object3D, globeCenter: Vector3) {
  const { camera, renderer, state, events } = ctx;
  const canvas = renderer.domElement;
  // Pass the hearth sightline around the +x edge of the 1.60 m tabletop.
  // pose(), aiming and the return from the globe must use one and the same eye.
  const localEye = new Vector3(globeCenter.x + .99, 1.17, globeCenter.z + .62);
  const delta = globeCenter.clone().sub(localEye);
  const restYaw = Math.atan2(-delta.x, -delta.z), restPitch = Math.atan2(delta.y, Math.hypot(delta.x, delta.z));
  const euler = new Euler(0, 0, 0, 'YXZ');
  let yaw = restYaw, pitch = restPitch, goalYaw = yaw, goalPitch = pitch;
  let gesture: { id: number; x: number; y: number; dx: number; dy: number; dragged: boolean } | null = null;
  function pose(position: Vector3, aim: Vector3) {
    frame.localToWorld(position.copy(localEye)); frame.localToWorld(aim.copy(globeCenter));
  }
  function cancelGesture() {
    if (!gesture) return;
    const id = gesture.id; gesture = null;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
  }
  function turn(dx: number, dy: number) {
    goalYaw -= dx * TURN;
    goalPitch = MathUtils.clamp(goalPitch + dy * TURN, rotation.min, rotation.max);
  }
  let tapHandler = (_x: number, _y: number) => {};
  canvas.addEventListener('pointerdown', e => {
    if (state.current !== 'desk' || gesture || !e.isPrimary || e.button !== 0) return;
    gesture = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, dragged: false };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!gesture || e.pointerId !== gesture.id) return;
    const dx = e.clientX - gesture.x, dy = e.clientY - gesture.y;
    gesture.x = e.clientX; gesture.y = e.clientY;
    if (gesture.dragged) { turn(dx, dy); return; }
    gesture.dx += dx; gesture.dy += dy;
    if (Math.hypot(gesture.dx, gesture.dy) >= DRAG_THRESHOLD) {
      turn(gesture.dx, gesture.dy); gesture.dragged = true;
    }
  });
  canvas.addEventListener('pointerup', e => {
    if (!gesture || e.pointerId !== gesture.id) return;
    const tap = !gesture.dragged;
    cancelGesture();
    if (tap && state.current === 'desk') tapHandler(e.clientX, e.clientY);
  });
  for (const type of ['pointercancel', 'lostpointercapture'] as const) canvas.addEventListener(type, e => {
    if (gesture?.id === e.pointerId) cancelGesture();
  });
  const restAim = new Vector3();
  events.on('state:change', ({ to }) => {
    cancelGesture(); canvas.style.touchAction = to === 'desk' ? 'none' : '';
    if (to !== 'desk') return;
    yaw = goalYaw = restYaw; pitch = goalPitch = restPitch;
    pose(camera.position, restAim); camera.lookAt(restAim);
  });
  return {
    pose,
    aimAt(world: Vector3) {
      const direction = world.clone().sub(frame.localToWorld(localEye.clone()));
      const desired = Math.atan2(-direction.x, -direction.z);
      goalYaw = yaw + Math.atan2(Math.sin(desired - yaw), Math.cos(desired - yaw));
      goalPitch = MathUtils.clamp(Math.atan2(direction.y, Math.hypot(direction.x, direction.z)), rotation.min, rotation.max);
    },
    onTap(handler: typeof tapHandler) { tapHandler = handler; },
    get dragging() { return gesture?.dragged ?? false; },
    get yaw() { return yaw; },
    update(dt: number, t: number) {
      yaw = MathUtils.damp(yaw, goalYaw, LOOK_DAMPING, dt); pitch = MathUtils.damp(pitch, goalPitch, LOOK_DAMPING, dt);
      // Shift both angles together to preserve the slew across every revolution.
      if (Math.abs(yaw) > 2 * Math.PI) {
        const offset = Math.trunc(yaw / (2 * Math.PI)) * 2 * Math.PI;
        yaw -= offset; goalYaw -= offset;
      }
      camera.position.copy(localEye);
      camera.position.y += .003 * Math.sin(t * Math.PI / 2);
      camera.position.x += .0013 * Math.sin(t * 1.19);
      frame.localToWorld(camera.position);
      camera.quaternion.setFromEuler(euler.set(pitch, yaw, .0011 * Math.sin(t * 1.4)));
    },
  };
}
