import type * as THREE from 'three';
import type { Ctx } from '../core/types';

/** Wohnliche Ausstattung der linken Raumhälfte (Besitz Paket A). Rückgabe: Tick je Frame. */
export function addRoomDecor(_room: THREE.Group, _ctx: Ctx): (dt: number, t: number) => void {
  return () => {};
}
