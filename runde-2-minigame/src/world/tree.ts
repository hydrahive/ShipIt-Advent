// Weihnachtsbaum (Besitz: r2/realismus).
// Vertrag: createTree(ctx) → TreeHandle; world/index.ts fügt root ein und ruft update().
// candles: alle Kerzen in fester Reihenfolge (Simon nutzt später 4 davon, L1 „anpusten“ nutzt setLit).
import * as THREE from 'three';
import { TREE } from '../config/layout';
import type { Ctx } from '../core/types';
import { addFir } from './tree-fir';
import { addTreeDecor } from './tree-decor';
import { addTreeCandles } from './tree-candles';
import { addTreeFinale } from './tree-finale';

export interface Candle { object: THREE.Object3D; readonly lit: boolean; setLit(on: boolean): void; flash?(ms: number): void }
export interface TreeHandle { root: THREE.Object3D; candles: Candle[]; update(dt: number, t: number): void }

export function createTree(ctx: Ctx): TreeHandle {
  const root = new THREE.Group(); root.name = 'tree';
  root.position.set(...TREE.position);
  const tiers = addFir(root, TREE.height);
  const decor = addTreeDecor(root, tiers, TREE.height, ctx);
  const { candles, update: updateCandles } = addTreeCandles(root, tiers, ctx);
  const finale = addTreeFinale(ctx, root, TREE.height, candles);
  const touchCapable = matchMedia('(any-pointer: coarse)');
  let touch = touchCapable.matches;
  let lastInput = performance.now();
  function input(event: PointerEvent) {
    lastInput = performance.now();
    touch = event.pointerType === 'touch' || event.pointerType === 'pen';
  }
  addEventListener('pointerdown', input);
  addEventListener('pointermove', input);
  addEventListener('keydown', () => { lastInput = performance.now(); });
  ctx.events.on('state:change', () => { lastInput = performance.now(); });
  return { root, candles, update(dt, t) {
    const idle = (performance.now() - lastInput) * .001;
    const hint = touch && ctx.state.current === 'room' && idle > 8 && idle < 8.8
      ? .40 * Math.sin(Math.PI * (idle - 8) / .8) : 0;
    const { sparkle, star, age } = finale();
    updateCandles(dt, t, hint);
    decor(hint, sparkle, star, age);
  } };
}
