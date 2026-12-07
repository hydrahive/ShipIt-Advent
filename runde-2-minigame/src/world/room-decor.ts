import * as T from 'three';
import type { Ctx } from '../core/types';
import { surface } from './materials';
import { Batch, textileBump } from './decor/batches';
import { chair, picture, shelf } from './decor/furnishings';
import { snack, stockings, wreath } from './decor/accents';

/** Wohnliche Ausstattung der linken Raumhälfte. Rückgabe: Dampf-Tick je Frame. */
export function addRoomDecor(room: T.Group, _ctx: Ctx): (dt: number, t: number) => void {
  const group = new T.Group(); group.name = 'stube-bewohnt'; room.add(group);
  const wood = new Batch(new T.MeshStandardMaterial({ vertexColors: true, map: surface('eiche'),
    bumpMap: surface('eiche-relief', false), bumpScale: .011, roughness: .77 }), group);
  const cloth = new Batch(new T.MeshStandardMaterial({ vertexColors: true, bumpMap: textileBump(),
    bumpScale: .021, roughness: .96, side: T.DoubleSide }), group);
  const accents = new Batch(new T.MeshStandardMaterial({ vertexColors: true, roughness: .68 }), group);
  chair(wood, cloth); shelf(group, wood); picture(group, wood); wreath(group, accents);
  const fireplace = room.getObjectByName('kamin');
  if (fireplace) stockings(cloth, fireplace);
  const tickSteam = snack(group, wood, accents);
  // Drei statische Materialgruppen, davon nur Holz und Textil im Schattenpass.
  wood.flush(true); cloth.flush(true); accents.flush();
  return (_dt, t) => tickSteam(t);
}
