// Weihnachtsbaum (Besitz: r2/realismus).
// Vertrag: createTree(ctx) → TreeHandle; world/index.ts fügt root ein und ruft update().
// candles: alle Kerzen in fester Reihenfolge (Simon nutzt später 4 davon, L1 „anpusten“ nutzt setLit).
import * as THREE from 'three';
import { TREE } from '../config/layout';
import type { Ctx } from '../core/types';
import { addFir } from './tree-fir';

export interface Candle { object: THREE.Object3D; readonly lit: boolean; setLit(on: boolean): void; flash?(ms: number): void }
export interface TreeHandle { root: THREE.Object3D; candles: Candle[]; update(dt: number, t: number): void }

export function createTree(_ctx: Ctx): TreeHandle {
  const root = new THREE.Group(); root.name = 'tree';
  root.position.set(...TREE.position);
  addFir(root, TREE.height);
  return { root, candles: [], update() {} };
}
