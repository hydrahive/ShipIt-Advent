import { BRIDGE, BROOK, HAMLETS, OVERLOOK } from '../config/layout';
import { MathUtils as M } from 'three';

// Broad shoulders around the valley; never change the playing core or the glass rim.
function shape(x: number, z: number) {
  const r = Math.hypot(x, z);
  const edge = M.smoothstep(r, 43, 61) * (1 - M.smoothstep(r, 99, 112));
  const swell = (a: number, b: number, width: number, depth: number) =>
    Math.exp(-(((x-a)/width) ** 2 + ((z-b)/depth) ** 2));
  const terrace = 3.2 * M.smoothstep(r, 49, 64) + 2.3 * M.smoothstep(r, 72, 85);
  const overlook = swell(OVERLOOK.x, OVERLOOK.z, 13, 17);
  return edge * (terrace + 12.5 * overlook + 5.3 * swell(77, 41, 22, 24)
    + 8.2 * swell(-31, -77, 28, 19) + 4.7 * swell(39, -76, 24, 21));
}
const pads = HAMLETS.map(h => ({ ...h, height: shape(h.x, h.z) }));
export function outerTerrain(x: number, z: number) {
  let height = shape(x, z);
  for (const h of pads) {
    const d = Math.hypot(x - h.x, z - h.z);
    if (d < h.size * 8) height = M.lerp(h.height, height, M.smoothstep(d, h.size * 4.7, h.size * 8));
  }
  return height;
}

export function brookX(z: number) { return BRIDGE.x + 5.2 * Math.sin((z - BRIDGE.z) * .058); }
export function brookY(z: number) {
  return outerTerrain(brookX(z), z) - .72;
}
export function brookBank(height: number, x: number, z: number) {
  if (z <= BROOK.fromZ || z >= BROOK.toZ || x > -53 || x < -85) return height;
  const end = M.smoothstep(z, BROOK.fromZ, BROOK.fromZ + 4) * (1 - M.smoothstep(z, BROOK.toZ - 4, BROOK.toZ));
  const bank = 1 - M.smoothstep(Math.abs(x - brookX(z)), BROOK.halfWidth + .55, BROOK.halfWidth + 3.5);
  return height - 1.55 * bank * end;
}
export const bridgeY = outerTerrain(BRIDGE.x, BRIDGE.z) + .32;
export function bridgeGround(height: number, x: number, z: number) {
  if (Math.abs(z - BRIDGE.z) > BRIDGE.halfWidth || Math.abs(x - BRIDGE.x) > BRIDGE.halfLength) return height;
  const ramp = M.smoothstep(Math.abs(x - BRIDGE.x), BRIDGE.halfLength - 1.25, BRIDGE.halfLength);
  return Math.max(height, M.lerp(bridgeY, height, ramp));
}
