import * as THREE from 'three';
import type { Ctx } from '../core/types';

/** Raumlicht der Stube (Besitz Paket B „Licht“). Kamin- und Kerzenlicht liegen in fireplace.ts / tree-candles.ts. */
export function createRoomLights(room: THREE.Group, ctx: Ctx): void {
  const ambient = new THREE.HemisphereLight(0xbbc5e1, 0xa07659, 1.04);
  room.add(ambient);
  // Breites, warmes Raumlicht und begrenzte Schattenfrustum nur um Baum/Teppich.
  const key = new THREE.DirectionalLight(0xffc28e, 2.45);
  key.position.set(-2.2, 3.08, 1.45);
  key.target.position.set(-.86, .28, -1.08);
  key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -2.4, right: 2.4, top: 2.25, bottom: -2.25, near: .2, far: 7.5 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = .018;
  key.shadow.bias = -.00023;
  key.shadow.radius = 2.1;
  room.add(key, key.target);
  const applyLightQuality = () => {
    const lowQuality = ctx.quality.level === 'low';
    ambient.intensity = lowQuality ? .76 : 1.04;
    const size = lowQuality ? 512 : 1024;
    if (key.shadow.mapSize.x === size) return;
    key.shadow.mapSize.set(size, size);
    // Three legt das Schattenziel nur neu an, wenn noch keines existiert.
    key.shadow.dispose();
    key.shadow.map = null;
    key.shadow.needsUpdate = true;
  };
  applyLightQuality();
  ctx.events.on('quality:change', applyLightQuality);

}
