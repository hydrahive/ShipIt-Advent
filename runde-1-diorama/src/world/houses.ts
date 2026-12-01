import * as T from 'three';
import type { HouseSpec } from '../config/layout';
import { ball, box, Cutouts, cylinder } from './craft';
import { overlay, surface } from './dorfPbr';
import { walnut } from './walnut';

const facade: Record<HouseSpec['id'], [number, number, number]> = {
  bakery: [0xd68d55, 0x923f4a, 0x4c766d], livingroom: [0x82a8b2, 0x425478, 0x305b65],
  workshop: [0x819965, 0x435f53, 0x9b443c], chapel: [0xe3ccab, 0x627694, 0x775346],
  house5: [0xd0948c, 0x724a68, 0x643b48], house6: [0xb09572, 0x3e6460, 0x543a32],
};
const snow = 0xe9f3ff;
const amber = new T.MeshStandardMaterial({ vertexColors: true, emissive: 0xffa23f, emissiveIntensity: 1.35 });

let materials: ReturnType<typeof houseMaterials> | undefined;
function houseMaterials() {
  const oak = walnut(1, 1, false); oak.vertexColors = true; oak.normalScale.set(.7, .7);
  return { wall: overlay(surface('fachwerk', .84), 'kopfstein-schnee', '', 'float(vMapUv.y < .23)'),
    roof: surface('schindeldach-schnee', 1.04), oak };
}

// A metric projection in house space: no per-piece UV stretch. Roof planes use
// their actual sloped cross-section; opposite faces flip the tangent direction.
function metric(mesh: T.Mesh<T.BufferGeometry>, tile: number, roof = false) {
  const { position: p, normal: n, uv } = mesh.geometry.attributes;
  const side = roof ? 1 : 0;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i);
    let u, v;
    if (side && Math.abs(ny) > .5) {
      u = z; v = x * ny - y * nx;
    } else if (Math.abs(ny) > .6) { u = x; v = -z * Math.sign(ny); }
    else if (Math.abs(nx) > Math.abs(nz)) { u = -z * Math.sign(nx); v = y; }
    else { u = x * Math.sign(nz); v = y; }
    uv.setXY(i, u / tile, v / tile);
  }
  return mesh;
}

export function house(spec: HouseSpec) {
  const g = new T.Group();
  const [wall, roof, accent] = facade[spec.id];
  const h = spec.id === 'chapel' ? 4.7 : spec.id === 'house6' ? 3.65 : 4.2;
  const rise = 2.45;
  const p = new Cutouts(), lit = new Cutouts(), masonry = new Cutouts(), roofing = new Cutouts();
  materials ??= houseMaterials();
  const wallTint = new T.Color(wall).lerp(new T.Color(0xffffff), .67).getHex();
  const roofTint = new T.Color(roof).lerp(new T.Color(0xffffff), .78).getHex();
  masonry.add(box(5.85, h - .64, 5.85), wallTint, 0, (h + .64) / 2, 0);
  masonry.add(box(5.94, .64, 5.94), 0xbfc4c7, 0, .32, 0);
  // Giebel aus Pappe: dreieckiger Kern + zwei überstehende, geschichtete Dachplatten.
  const profile = new T.Shape().moveTo(-3, 0).lineTo(3, 0).lineTo(0, rise).closePath();
  masonry.add(new T.ExtrudeGeometry(profile, { depth: 5.85, bevelEnabled: false }), wallTint, 0, h, -2.925);
  const slope = Math.atan2(rise, 3), length = 4.25;
  for (const s of [-1, 1]) {
    roofing.add(box(length, 0.32, 6.55).rotateZ(-s * slope), roofTint, s * 1.56, h + 1.22, 0);
    for (let i = 0; i < 7; i++) {
      roofing.add(ball(1).scale(0.39, 0.16 + (i % 3) * 0.06, 0.55), snow, s * 3.14, h + 0.21, (i - 3) * 0.9);
    }
    p.add(box(.2, h, .19), accent, s * 2.8, h / 2, 2.96);
    p.add(box(1.38, 1.65, .15), accent, s * 1.87, 2.25, 2.99);
    for (const dx of [-.29, .29]) for (const dy of [-.34, .34]) {
      lit.add(box(.49, .58, .08), 0xffd285, s * 1.87 + dx, 2.25 + dy, 3.08);
    }
    p.add(box(1.57, .17, .35), snow, s * 1.87, 1.46, 3.09);
    p.add(box(.13, 1.5, 1.3), accent, s * 2.96, 2.18, -.35);
    for (const dz of [-.27, .27]) lit.add(box(.08, 1.26, .44), 0xffc991, s * 3.045, 2.18, -.35 + dz);
  }
  for (const z of [-2.95, 2.95]) {
    p.add(box(5.85, .19, .13), accent, 0, .39, z);
    p.add(box(5.85, .19, .13), accent, 0, h - .12, z);
  }
  p.add(box(1.62, 2.62, .18), accent, 0, 1.31, 2.99);
  p.add(box(1.25, 2.35, .12), 0x53332d, 0, 1.18, 3.09);
  p.add(box(1.86, .23, .62), 0xb9c7d7, 0, .13, 3.19);
  p.add(ball(.09), 0xe9b860, .43, 1.14, 3.2);
  // Kaminöffnung bleibt genau am alten Gameplay-Anker (0, 7, 0).
  p.add(box(.86, 1.6, .9), 0x835354, 0, 6.08, 0);
  p.add(box(1.08, .21, 1.03), 0xc68a77, 0, 6.86, 0);
  p.add(box(.6, .025, .57), 0x413143, 0, 6.98, 0);

  if (spec.id === 'bakery') {
    p.add(box(2.4, .94, .17), 0x694234, 0, 3.35, 3.17);
    for (const x of [-.28, .28]) {
      p.add(new T.TorusGeometry(.24, .056, 6, 14).scale(1.35, 1, 1), 0xe89b4e, x, 3.34, 3.30);
      p.add(box(.61, .09, .1).rotateZ(x > 0 ? -.38 : .38), 0xffbd63, x * .49, 3.30, 3.31);
    }
    for (let i = 0; i < 5; i++) p.add(box(.07, .035, .035), snow, (i - 2) * .17, 3.51 + .034 * (i % 2), 3.36);
  } else if (spec.id === 'chapel') {
    masonry.add(box(1.75, 4.7, 1.85), wallTint, 0, 6.22, 2.33);
    roofing.add(cylinder(0, 1.57, 2.7, 4).rotateY(Math.PI / 4), roofTint, 0, 9.75, 2.33);
    p.add(ball(.22), 0xf6c566, 0, 11.19, 2.33);
    p.add(new T.TorusGeometry(.57, .12, 6, 12), accent, 0, 6.9, 3.3);
    lit.add(cylinder(.49, .49, .12).rotateX(Math.PI / 2), 0xffc778, 0, 6.9, 3.32);
    p.add(box(.12, .95, .19), roof, 0, 6.9, 3.4);
    p.add(box(.95, .12, .19), roof, 0, 6.9, 3.4);
  } else {
    p.add(box(1.35, .95, .17), accent, 0, h + .70, 2.99);
    for (const x of [-.28, .28]) lit.add(box(.46, .71, .1), 0xffca7d, x, h + .70, 3.09);
  }
  for (const batch of [metric(masonry.finish(g, materials.wall), 3),
    metric(roofing.finish(g, materials.roof), 2.8, true), metric(p.finish(g, materials.oak), 1.6)]) {
    batch.castShadow = batch.receiveShadow = true;
  }
  lit.finish(g, amber);
  return g;
}
