// Öffentliche Schnittstelle des World-Builders (ARCHITEKTUR §5). Signaturen = Vertrag (Lead).
// M0-Stand: Graybox-Platzhalter vom Lead, damit Engine und World parallel arbeiten können.
// Der World-Builder ersetzt die Implementierungen (gern in eigenen Dateien), die Signaturen bleiben.
import * as THREE from 'three';
import type { Built, Quality } from '../core/types';
import {
  INTERIORS, INTERIOR_Y, GLOBE_RADIUS,
} from '../config/layout';

const mat = (color: number, emissive = 0) => new THREE.MeshStandardMaterial({ color, emissive, roughness: 0.9 });

/** Schreibtisch + Zimmer in ECHTEN Metern (wird in deskRoot mit DESK_SCALE gesetzt).
 *  Pflicht-Anker: 'globeCenter' = Kugelmittelpunkt in Tisch-Koordinaten (echte Meter). */
export function buildDesk(_q: Quality): Built {
  const root = new THREE.Group();
  root.name = 'desk';
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.8), mat(0x6b4226));
  top.position.y = 0.75;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.07, 24), mat(0x4a2c17));
  base.position.y = 0.775 + 0.035;
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 12), mat(0xfff1d0, 0x332200));
  candle.position.set(0.45, 0.835, 0.1);
  const light = new THREE.PointLight(0xffb060, 3, 3, 1.5);
  light.position.set(0.45, 0.93, 0.1);
  const room = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 6), new THREE.MeshStandardMaterial({ color: 0x2a1f1a, side: THREE.BackSide }));
  room.position.y = 1.5;
  root.add(top, base, candle, light, room);
  return {
    root,
    anchors: { globeCenter: new THREE.Vector3(0, 0.775 + 0.07 + 0.15, 0) },
    update: (_dt, t) => { light.intensity = 2.6 + Math.sin(t * 13) * 0.25 + Math.sin(t * 7.3) * 0.2; },
  };
}

/** Glaskugel in DORF-Metern, Mittelpunkt (0,0,0) – die Engine setzt sie auf GLOBE_CENTER. Radius GLOBE_RADIUS. */
export function buildGlobe(_q: Quality): Built {
  const glass = new THREE.Mesh(
    new THREE.SphereGeometry(GLOBE_RADIUS, 64, 48),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, roughness: 0.05, ior: 1.3, thickness: 2, transparent: true, opacity: 0.35, side: THREE.DoubleSide }),
  );
  glass.name = 'globe-glass';
  glass.renderOrder = 10;
  return { root: glass };
}

// Außenwelt: Pflicht-Anker und Bodensampling, siehe village.ts.
export { buildVillage, groundHeight } from './village';

/** Innenräume (gleiche Szene, y = INTERIOR_Y). Pflicht-Anker je Raum: 'inside:<id>' (Spawn hinter der Tür),
 *  'exit:<id>' (Tür innen), plus Interaktionspunkte z. B. 'fireplace:livingroom', 'tree:livingroom', 'oven:bakery'. */
export function buildInteriors(_q: Quality): Built {
  const root = new THREE.Group();
  root.name = 'interiors';
  const anchors: Record<string, THREE.Vector3> = {};
  const colliders: Built['colliders'] = [];
  for (const [id, r] of Object.entries(INTERIORS)) {
    const room = new THREE.Mesh(new THREE.BoxGeometry(r.w, r.h, r.d), new THREE.MeshStandardMaterial({ color: 0xd9b48a, side: THREE.BackSide }));
    room.position.set(r.x, INTERIOR_Y + r.h / 2, r.z);
    const lamp = new THREE.PointLight(0xffc27a, 6, 14, 1.5);
    lamp.position.set(r.x, INTERIOR_Y + r.h - 0.5, r.z);
    root.add(room, lamp);
    anchors[`inside:${id}`] = new THREE.Vector3(r.x, INTERIOR_Y, r.z + r.d / 2 - 1.5);
    anchors[`exit:${id}`] = new THREE.Vector3(r.x, INTERIOR_Y, r.z + r.d / 2 - 0.5);
    const hw = r.w / 2, hd = r.d / 2, y0 = INTERIOR_Y, y1 = INTERIOR_Y + r.h;
    colliders.push(
      { type: 'box', min: [r.x - hw - 1, y0, r.z - hd - 1], max: [r.x - hw, y1, r.z + hd + 1] },
      { type: 'box', min: [r.x + hw, y0, r.z - hd - 1], max: [r.x + hw + 1, y1, r.z + hd + 1] },
      { type: 'box', min: [r.x - hw - 1, y0, r.z - hd - 1], max: [r.x + hw + 1, y1, r.z - hd] },
      { type: 'box', min: [r.x - hw - 1, y0, r.z + hd], max: [r.x + hw + 1, y1, r.z + hd + 1] },
    );
  }
  anchors['fireplace:livingroom'] = new THREE.Vector3(INTERIORS.livingroom.x, INTERIOR_Y, INTERIORS.livingroom.z - 3);
  anchors['tree:livingroom'] = new THREE.Vector3(INTERIORS.livingroom.x + 3, INTERIOR_Y, INTERIORS.livingroom.z - 2);
  anchors['oven:bakery'] = new THREE.Vector3(INTERIORS.bakery.x, INTERIOR_Y, INTERIORS.bakery.z - 3);
  return { root, anchors, colliders };
}

/** Nikolaus (Höhe 1,8 m, Füße bei y=0, Blick +z). animate(): prozedurale Animation. */
export function buildSanta(): Built & { animate(mode: 'idle' | 'walk' | 'run' | 'wave' | 'give' | 'jump', speed: number, t: number): void } {
  const root = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1.0, 4, 8), mat(0xc0282d));
  body.position.y = 0.9;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), mat(0xf1c9a5));
  head.position.y = 1.6;
  root.add(body, head);
  return { root, animate: (_m, _s, t) => { body.scale.y = 1 + Math.sin(t * 2) * 0.01; } };
}

/** Schlitten mit 4 Rentieren (Blick +z). setRun(speed 0..1) treibt den Laufzyklus. Anker 'seat' = Kameraposition Ego. */
export function buildSleigh(): Built & { setRun(speed: number, t: number): void } {
  const root = new THREE.Group();
  const sled = new THREE.Mesh(new THREE.BoxGeometry(2, 1.2, 3), mat(0xa31d22));
  sled.position.y = 0.8;
  root.add(sled);
  const deer: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.2, 1.6), mat(0x7b5233));
    d.position.set(i % 2 ? 0.8 : -0.8, 1, 3.5 + Math.floor(i / 2) * 2.4);
    deer.push(d); root.add(d);
  }
  return {
    root,
    anchors: { seat: new THREE.Vector3(0, 2.2, -0.4) },
    setRun: (s, t) => deer.forEach((d, i) => { d.position.y = 1 + Math.abs(Math.sin(t * 8 + i)) * 0.25 * s; }),
  };
}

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
