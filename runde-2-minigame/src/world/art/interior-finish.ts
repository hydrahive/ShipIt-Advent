import { Color, Float32BufferAttribute, Vector3, type Mesh } from 'three';
import { FIREPLACE, ROOM, TREE, WINDOW } from '../../config/layout';

type Finish = 'wall' | 'ceiling' | 'ground';
const lime = new Color(0xc3b39a), ceilingLime = new Color(0xd0bea1);
const bell = (d: number, radius: number) => Math.exp(-((d / radius) ** 2));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Wert-Rauschen ohne feste Periode; benachbarte Teile der Fensterwand teilen denselben Ortsbezug.
function limeGrain(x: number, y: number, z: number) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const u = smooth(x - i), v = smooth(y - j), w = smooth(z - k);
  const hash = (a: number, b: number, c: number) => {
    const n = Math.imul(a, 501125321) ^ Math.imul(b, 1136930381) ^ Math.imul(c, 1720413743);
    const m = Math.imul(n ^ (n >>> 15), 668265263);
    return ((m ^ (m >>> 13)) >>> 0) / 4294967296;
  };
  const row = (b: number, c: number) => mix(hash(i, b, c), hash(i + 1, b, c), u);
  return mix(mix(row(j, k), row(j + 1, k), v), mix(row(j, k + 1), row(j + 1, k + 1), v), w);
}

/** Statische, breit gestreute Lichtanteile auf der Innenhülle; keine zusätzlichen Lichter oder Pässe. */
export function bakeInteriorFinish(mesh: Mesh, finish: Finish) {
  mesh.updateMatrix();
  const { position, normal, uv } = mesh.geometry.attributes;
  const p = new Vector3();
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const { x, y, z } = p.fromBufferAttribute(position, i).applyMatrix4(mesh.matrix);
    const cornerX = ROOM.width / 2 - Math.abs(x), cornerZ = z - WINDOW.center[2];
    const corner = bell(cornerX, .43) * bell(cornerZ, .54);
    const tree = bell(Math.hypot(x - TREE.position[0], z - TREE.position[2]), finish === 'ground' ? 1.76 : 2);
    const fire = bell(Math.hypot(x - FIREPLACE.position[0] + .4, z - FIREPLACE.position[2]), 1.87);
    const window = bell(Math.hypot(x - WINDOW.center[0], z - WINDOW.center[2]), 1.14) * bell(y - 1.55, 1.5);
    let r: number, g: number, b: number;
    if (finish === 'ground') {
      const fill = .60 - .09 * corner;
      r = fill + .40 * tree + .30 * fire;
      g = fill + .35 * tree + .23 * fire;
      b = fill + .28 * tree + .15 * fire + .06 * window;
    } else {
      const isCeiling = finish === 'ceiling';
      const plaster = isCeiling ? ceilingLime : lime;
      const mottle = (limeGrain(x * 2.8, y * 3.8, z * 2.5) - .5) * (isCeiling ? .055 : .10)
        + (limeGrain(x * 8, y * 8, z * 8) - .5) * (isCeiling ? .03 : .075);
      const edge = bell(ROOM.height - y, .30) * (isCeiling ? Math.max(bell(cornerX, .39), bell(cornerZ, .34)) : 1);
      const fill = (isCeiling ? .69 : .72) - .16 * corner - .24 * edge + mottle;
      const glow = .27 * tree * bell(y - 1.39, 1.43) + .25 * fire * bell(y - .85, 1.58);
      r = plaster.r * (fill + glow);
      g = plaster.g * (fill + .66 * glow + .06 * window);
      b = plaster.b * (fill + .30 * glow + .19 * window);
      if (!isCeiling) {
        // Nur das feine Relief nutzt UVs; der großflächige Farbauftrag ist aperiodisch.
        const u = Math.abs(normal.getX(i)) > .5 ? z : x;
        const v = Math.abs(normal.getY(i)) > .5 ? z : y;
        uv.setXY(i, u * 1.25, v * 1.25);
      }
    }
    colors.set([r, g, b], i * 3);
  }
  mesh.geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
}
