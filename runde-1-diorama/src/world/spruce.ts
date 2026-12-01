import * as T from 'three';
import { Cutouts, cylinder, seed } from './craft';
import { surface } from './dorfPbr';

// A folded spray with a serrated outline, separate upper and lower surfaces.
function spray(length: number, width: number, rise: number, snow: boolean) {
  const pos: number[] = [], ix: number[] = [];
  const rings = 10;
  for (let i = 0; i <= rings; i++) {
    const u = i / rings;
    const r = width * Math.max(.025, Math.sin(Math.PI * u) ** .79 * (1 - u * .36)) * (i % 2 ? .72 : 1);
    const y = rise * u + Math.sin(u * 3.95) * length * .09 + (snow ? .035 : 0);
    pos.push(u * length, y - .12 * r, -r, u * length, y + .33 * r, 0, u * length, y - .12 * r, r);
    if (i) {
      const a = (i - 1) * 3;
      ix.push(a,a+1,a+3, a+1,a+4,a+3, a+1,a+2,a+4, a+2,a+5,a+4);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(ix); geo.computeVertexNormals();
  return geo;
}

const foliage = new T.MeshStandardMaterial({ vertexColors: true, roughness: .88, side: T.DoubleSide });
let bark: T.MeshStandardMaterial | undefined;
export function spruce(height: number, width: number, hero = false, snowy = true, distant = false) {
  const group = new T.Group();
  const rng = seed(hero ? 2017 : 4511), b = new Cutouts();
  const ornaments: T.Vector3[] = [];
  const levels = hero ? 11 : distant ? 5 : 8;
  for (let i = 0; i < levels; i++) {
    const t = i / levels, y = (.14 + t * .82) * height;
    const length = width * (1 - t) ** .88;
    const count = (hero ? 13 : distant ? 7 : 10) - Math.floor(t * (distant ? 3 : 5)), phase = i * 2.4;
    for (let j = 0; j < count; j++) {
      const a = phase + (j + (rng() - .5) * .44) * 2 * Math.PI / count;
      const span = length * (.7 + rng() * .3), w = span * (.19 + rng() * .11);
      const droop = span * (-.22 + rng() * .18) + t * .14;
      const base = y + (rng() - .5) * height * .047;
      b.add(spray(span, w, droop, false).rotateY(a), [0x234d41, 0x184236, 0x345f4a][(j + i) % 3], 0, base, 0);
      if (snowy && (j + i) % 5 !== 0) {
        b.add(spray(span * (.66 + rng() * .15), w * .81, droop * .72, true).rotateY(a),
          j % 3 ? 0xc3d3df : 0xaabdcf, 0, base + .048, 0);
      }
      if (hero && (j + 2 * i) % 3 === 0) {
        ornaments.push(new T.Vector3(Math.cos(a) * span * .88, base + droop * .8, -Math.sin(a) * span * .88));
      }
    }
  }
  // Irregular fresh shoots break up the slender crown.
  for (let i = 0; i < 7; i++) {
    b.add(spray(height * .058, height * .014, height * .106, snowy && i % 2 === 0).rotateY(i * 2.4),
      !snowy || i % 2 ? 0x315849 : 0xd3e0ee, 0, height * (.89 + i * .006), 0);
  }
  const crown = b.finish(group, foliage);
  const trunkGeo = cylinder(height * .012, height * .041, height * .96, 9).translate(0, height * .48, 0);
  const uv = trunkGeo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (hero ? 3 : 1), uv.getY(i) * height * .8);
  bark ??= surface('fichtenrinde', .86);
  bark.vertexColors = false;
  const trunk = new T.Mesh(trunkGeo, bark);
  return { crown, trunk, ornaments };
}
