import { MathUtils, Vector3 } from 'three';
import type { buildCharacter } from '../world';

export type Character = ReturnType<typeof buildCharacter>;

export function createBehavior(character: Character, spot: Vector3, waypoints: Vector3[] = [], options?: { ambient: boolean; speed: number; steer?: (position: Vector3, direction: Vector3, dt: number) => void }) {
  const { root } = character;
  root.position.copy(spot);
  let next = 0;
  let rest = options?.ambient ? 0 : 2;
  let reactUntil = 0;
  let running = false;
  const direction = new Vector3(), gaze = new Vector3();
  return {
    position: root.position,
    react(t: number, run: boolean) { reactUntil = t + (run ? 1.65 : 1.05); running = run; },
    reset() { root.position.copy(spot); root.rotation.set(0, 0, 0); next = 0; rest = 2; reactUntil = 0; },
    update(dt: number, t: number, player: Vector3 | null, talking: boolean, singing: boolean) {
      let mode: Parameters<Character['animate']>[0] = singing ? 'sing' : talking ? 'talk' : 'idle';
      const target = waypoints[next];
      const nearby = player && root.position.distanceToSquared(player) < 16;
      if (t < reactUntil) {
        mode = running && t < reactUntil - .65 ? 'run' : 'laugh';
        if (mode === 'run') {
          // Nur bis zum sicheren Rand des eigenen Laufwegs ausweichen.
          direction.copy(waypoints[0] ?? spot).sub(root.position);
          const distance = direction.length();
          if (distance > .08) root.position.addScaledVector(direction, Math.min(1, dt * 2.8 / distance));
          else direction.set(0, 0, 0);
        } else direction.set(0, 0, 0);
      } else if (nearby || (player && talking)) {
        if (character.lookAtPlayer) direction.set(0, 0, 0);
        else direction.copy(player).sub(root.position);
      }
      else if (target && !talking && !singing && (rest -= dt) <= 0) {
        direction.copy(target).sub(root.position);
        if (options?.ambient) direction.y = 0;
        const distance = direction.length();
        if (distance < .02) { next = (next + 1) % waypoints.length; rest = options?.ambient ? 0 : 2.2; }
        else {
          direction.multiplyScalar(Math.min(1, dt * (options?.speed ?? .7) / distance));
          options?.steer?.(root.position, direction, dt);
          if (direction.lengthSq() > 1e-8) { root.position.add(direction); mode = 'walk'; }
        }
      } else direction.set(0, 0, 0);
      if (Math.hypot(direction.x, direction.z) > .0001) {
        const yaw = Math.atan2(direction.x, direction.z);
        const diff = Math.atan2(Math.sin(yaw - root.rotation.y), Math.cos(yaw - root.rotation.y));
        root.rotation.y += diff * MathUtils.damp(0, 1, 9, dt);
      }
      // Auch die M0-Figuren, deren animate() noch alle Modi gleich behandelt, wippen sichtbar.
      root.rotation.z = mode === 'sing' ? Math.sin(t * 5 + spot.x) * .09
        : mode === 'laugh' ? Math.sin(t * 15) * .065 : 0;
      if (character.lookAtPlayer) {
        if (player) { gaze.copy(player); gaze.y += 1.65; }
        character.lookAtPlayer(player ? gaze : null, dt);
      }
      character.animate(mode, t);
      character.update?.(dt, t);
    },
  };
}
