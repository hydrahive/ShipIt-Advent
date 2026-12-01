import { BRIDGE, BROOK, HAMLETS, OVERLOOK } from '../config/layout';
import { MathUtils as M } from 'three';

// Broad shoulders around the valley; never change the playing core or the glass rim.
function legacyShape(x: number, z: number) {
  const r = Math.hypot(x, z);
  const edge = M.smoothstep(r, 43, 61) * (1 - M.smoothstep(r, 99, 112));
  const swell = (a: number, b: number, width: number, depth: number) =>
    Math.exp(-(((x-a)/width) ** 2 + ((z-b)/depth) ** 2));
  const terrace = 3.2 * M.smoothstep(r, 49, 64) + 2.3 * M.smoothstep(r, 72, 85);
  const overlook = swell(OVERLOOK.x, OVERLOOK.z, 13, 17);
  return edge * (terrace + 12.5 * overlook + 5.3 * swell(77, 41, 22, 24)
    + 8.2 * swell(-31, -77, 28, 19) + 4.7 * swell(39, -76, 24, 21));
}
const pads = HAMLETS.map(h => ({ ...h, height: legacyShape(h.x, h.z) }));

// A continuous shoulder with an irregular crest, not four separate islands.
function shape(x: number, z: number) {
  const r = Math.hypot(x, z);
  if (r <= 43 || r >= 112) return legacyShape(x, z);
  const a = Math.atan2(z, x);
  const crest = 99 + 2.8 * Math.sin(3 * a + .52) + 1.65 * Math.cos(7 * a - .7);
  const ridge = M.smoothstep(r, crest - 15, crest) * (1 - M.smoothstep(r, crest, 112));
  const height = 6.1 + 1.55 * Math.sin(3 * a + .83) + 1.13 * Math.cos(7 * a - .29) + .71 * Math.sin(11 * a);
  const terrace = (3.2 * M.smoothstep(r, 49, 64) + 2.3 * M.smoothstep(r, 72, 85))
    * (1 - M.smoothstep(r, 99, 112));
  const water = M.smoothstep(Math.abs(x - brookX(z)), BROOK.halfWidth + 3.75, BROOK.halfWidth + 9);
  const basin = (z > BROOK.fromZ - 5 && z < BROOK.toZ + 5)
    ? 1 - (1 - water) * M.smoothstep(z, BROOK.fromZ - 5, BROOK.fromZ)
      * (1 - M.smoothstep(z, BROOK.toZ, BROOK.toZ + 5)) : 1;
  const vista = M.smoothstep(Math.hypot(x - OVERLOOK.x, z - OVERLOOK.z), 8, 24);
  return M.lerp(legacyShape(x, z), terrace + ridge * height, M.smoothstep(r, 43, 61) * basin * vista);
}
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
