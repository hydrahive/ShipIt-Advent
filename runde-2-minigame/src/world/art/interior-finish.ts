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
    const cornerX = ROOM.width / 2 - Math.abs(x), cornerZ = Math.abs(z - WINDOW.center[2]);
    const corner = bell(cornerX, .43) * bell(cornerZ, .54);
    const tree = bell(Math.hypot(x - TREE.position[0], z - TREE.position[2]), finish === 'ground' ? 1.76 : 2);
    const fire = bell(Math.hypot(x - FIREPLACE.position[0] + .4, z - FIREPLACE.position[2]), 1.87);
    const window = bell(Math.hypot(x - WINDOW.center[0], z - WINDOW.center[2]), 1.14) * bell(y - 1.55, 1.5);
    let r: number, g: number, b: number;
    if (finish === 'ground') {
      const fill = .65 - .08 * corner - .09 * Math.max(bell(cornerX, .38), bell(cornerZ, .30));
      r = fill + .40 * tree + .30 * fire;
      g = fill + .35 * tree + .23 * fire;
      b = fill + .28 * tree + .15 * fire + .06 * window;
    } else {
      const isCeiling = finish === 'ceiling';
      const plaster = isCeiling ? ceilingLime : lime;
      // Unregelmäßige Lasur und kurze, schräge Spuren vom Glätter statt Kachelfugen.
      const mottle = (limeGrain(x * 1.65 + y * .44, y * 2.7 + z * .5, z * 1.7) - .5) * .17
        + (limeGrain(x * 4.1 + y * 2.8, y * 6.7 + z * .8, z * 4.3) - .5) * (isCeiling ? .055 : .115)
        + (limeGrain(x * 7.8, y * 8, z * 8.6) - .5) * .065;
      const edge = bell(ROOM.height - y, .30) * (isCeiling ? Math.max(bell(cornerX, .39), bell(cornerZ, .34)) : 1);
      const fill = (isCeiling ? .56 : .63) - .16 * corner - .19 * edge + mottle;
      const glow = isCeiling ? .18 * tree + .26 * fire
        : .35 * tree * bell(y - 1.36, 1.12) + .41 * fire * bell(y - .94, 1.34);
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
    colors[i * 3] = r; colors[i * 3 + 1] = g; colors[i * 3 + 2] = b;
  }
  mesh.geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
}

/** Faserrichtung längs der Sockelbohle; nur das Innere einer einzelnen Eichenbohle abtasten. */
export function alignWainscot(mesh: Mesh, side: boolean, phase: number) {
  const { uv } = mesh.geometry.attributes;
  for (let i = 0; i < uv.count; i++) {
    const along = uv.getX(i), across = uv.getY(i);
    uv.setXY(i, phase + across * .083, side ? .09 + along * .78 : .98 - along * .94);
  }
}
