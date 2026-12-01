import { MathUtils, Vector3 } from 'three';
import type { buildCharacter } from '../world';

export type Character = ReturnType<typeof buildCharacter>;

export function createBehavior(character: Character, spot: Vector3, waypoints: Vector3[] = []) {
  const { root } = character;
  root.position.copy(spot);
  let next = 0;
  let rest = 2;
  const direction = new Vector3();
  return {
    home: spot,
    position: root.position,
    reset() { root.position.copy(spot); next = 0; rest = 2; },
    update(dt: number, t: number, player: Vector3 | null, talking: boolean) {
      let mode: Parameters<Character['animate']>[0] = talking ? 'talk' : 'idle';
      const target = waypoints[next];
      const nearby = player && root.position.distanceToSquared(player) < 16;
      if (nearby || (player && talking)) direction.copy(player).sub(root.position);
      else if (target && !talking && (rest -= dt) <= 0) {
        direction.copy(target).sub(root.position);
        const distance = direction.length();
        if (distance < .02) { next = (next + 1) % waypoints.length; rest = 2.2; }
        else { root.position.addScaledVector(direction, Math.min(1, dt * .7 / distance)); mode = 'walk'; }
      } else direction.set(0, 0, 0);
      if (Math.hypot(direction.x, direction.z) > .05) {
        const yaw = Math.atan2(direction.x, direction.z);
        const diff = Math.atan2(Math.sin(yaw - root.rotation.y), Math.cos(yaw - root.rotation.y));
        root.rotation.y += diff * MathUtils.damp(0, 1, 9, dt);
      }
      character.animate(mode, t);
      character.update?.(dt, t);
    },
  };
}
