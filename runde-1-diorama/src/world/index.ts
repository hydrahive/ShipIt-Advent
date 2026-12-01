// Öffentliche Bauteile (ARCHITEKTUR §5). Schreibtisch in echten Metern, übrige Bauteile in Dorfmetern.
export { buildDesk } from './desk';
export { buildGlobe } from './globe';
export { buildVillage, groundHeight, villageFog } from './village';
// inside:/exit:<id> und Interaktionsanker in Weltkoordinaten.
export { buildInteriors } from './interiors';
// Figuren und Schlitten in lokalen Koordinaten, Blick nach +z.
export { buildSanta } from './santa';
import type { Object3D, Vector3 } from 'three';
import { buildSleigh as buildSleighRig } from './sleigh';

// Keep live local anchors by rig root; Gameplay and FX use the same instance.
const rigAnchors = new WeakMap<Object3D, Record<string, Vector3>>();
export function buildSleigh(): ReturnType<typeof buildSleighRig> {
  const rig = buildSleighRig();
  if (rig.anchors) rigAnchors.set(rig.root, rig.anchors);
  return rig;
}
export function sleighTrailAnchors(root: Object3D) { return rigAnchors.get(root); }
export { buildCharacter } from './character';
export { preloadWorldModels } from './models';
export { villageFogScale } from './villageAtmosphere';

export { buildCabin, type CabinBuilt, type CabinControls, type CabinAction } from './cabin';
