// Öffentliche Schnittstelle des World-Builders (ARCHITEKTUR §5). Signaturen = Vertrag (Lead).
// M0-Stand: Graybox-Platzhalter vom Lead, damit Engine und World parallel arbeiten können.
// Der World-Builder ersetzt die Implementierungen (gern in eigenen Dateien), die Signaturen bleiben.
import * as THREE from 'three';
import type { Built } from '../core/types';

const mat = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.9 });

// Schreibtisch in echten Metern, Glas in Dorfmetern (Engine versetzt es zu GLOBE_CENTER).
export { buildDesk } from './desk';
export { buildGlobe } from './globe';

// Außenwelt: Pflicht-Anker und Bodensampling, siehe village.ts.
export { buildVillage, groundHeight, villageFog } from './village';

// Innenräume: inside:/exit:<id> und Interaktionsanker in Weltkoordinaten.
export { buildInteriors } from './interiors';

// Nikolaus: bewegliche Filzfigur mit Gesicht nach +z.
export { buildSanta } from './santa';

// Schlitten und Gespann: Blick +z, seat und animierte trail-Anker im lokalen Raum.
export { buildSleigh } from './sleigh';

/** Generische Figur für NPCs. kind bestimmt Aussehen. Füße y=0, Blick +z. */
export function buildCharacter(kind: 'child' | 'baker' | 'elf' | 'snowman' | 'singer' | 'reindeer' | 'villager'): Built & { animate(mode: 'idle' | 'walk' | 'talk' | 'laugh' | 'run' | 'sing', t: number): void } {
  const colors: Record<string, number> = { child: 0x3a7bd5, baker: 0xffffff, elf: 0x2f9e44, snowman: 0xffffff, singer: 0x7b2cbf, reindeer: 0x7b5233, villager: 0xd08c2a };
  const h = kind === 'child' || kind === 'elf' ? 1.1 : kind === 'reindeer' ? 1.4 : 1.7;
  const root = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, h - 0.6, 4, 8), mat(colors[kind]));
  body.position.y = h / 2;
  root.add(body);
  return { root, animate: (_m, t) => { body.rotation.z = Math.sin(t * 2) * 0.03; } };
}
