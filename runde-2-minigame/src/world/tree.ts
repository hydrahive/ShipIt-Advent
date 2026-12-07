// Weihnachtsbaum (Besitz: r2/realismus). Lead-Platzhalter mit Vertrag.
// Vertrag: createTree(ctx) → TreeHandle; world/index.ts fügt root ein und ruft update().
// candles: alle Kerzen in fester Reihenfolge (Simon nutzt später 4 davon, L1 „anpusten“ nutzt setLit).
import * as THREE from 'three';
import { TREE } from '../config/layout';
import type { Ctx } from '../core/types';

export interface Candle { object: THREE.Object3D; readonly lit: boolean; setLit(on: boolean): void; flash?(ms: number): void }
export interface TreeHandle { root: THREE.Object3D; candles: Candle[]; update(dt: number, t: number): void }

export function createTree(_ctx: Ctx): TreeHandle {
  const root = new THREE.Group(); root.name = 'tree';
  root.position.set(TREE.position[0], 0, TREE.position[2]);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.75, TREE.height, 12), new THREE.MeshStandardMaterial({ color: 0x1d4a2a }));
  cone.position.y = TREE.height / 2 + 0.1; cone.castShadow = true; root.add(cone);
  return { root, candles: [], update() {} };
}
