import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WINDOW } from '../config/layout';

// Ein Mesh pro Material und beweglicher Baugruppe, keine zusätzlichen Schattenpässe.
type Parts = Map<T.MeshStandardMaterial, T.BufferGeometry[]>;
function part(batch: Parts, mat: T.MeshStandardMaterial, geo: T.BufferGeometry,
  x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) {
  if (geo.index) { const g = geo.toNonIndexed(); geo.dispose(); geo = g; }
  const rotation = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz));
  geo.applyMatrix4(rotation).translate(x, y, z);
  if (!batch.has(mat)) batch.set(mat, []);
  batch.get(mat)!.push(geo);
}
function mount(batch: Parts, parent: T.Object3D) {
  for (const [mat, geometries] of batch) {
    const geometry = mergeGeometries(geometries);
    geometries.forEach(g => g.dispose());
    parent.add(new T.Mesh(geometry, mat));
  }
}

export function musicBoxModel() {
  const wood = new T.MeshStandardMaterial({ color: 0x794222, roughness: .53 });
  const dark = new T.MeshStandardMaterial({ color: 0x452619, roughness: .69 });
  const brass = new T.MeshStandardMaterial({ color: 0xe7b56e, metalness: .49, roughness: .31, emissive: 0xf0af57 });
  const red = new T.MeshStandardMaterial({ color: 0x9b1920, roughness: .77 });
  const ivory = new T.MeshStandardMaterial({ color: 0xffe6bc, roughness: .73 });
  const root = new T.Group(); root.name = 'musikspieluhr';
  // Zwischen Baum und Fenster, hinter und rechts der Päckchen (auch Hochkant sichtbar).
  root.position.set(WINDOW.center[0] - WINDOW.width / 2 - .35, .58, WINDOW.center[2] + .55);
  root.rotation.y = .16;
  const body: Parts = new Map(), cap: Parts = new Map(), handle: Parts = new Map(), saint: Parts = new Map();
  const box = (b: Parts, m: typeof wood, w: number, h: number, d: number, x: number, y: number, z: number, rz = 0) =>
    part(b, m, new T.BoxGeometry(w, h, d), x, y, z, 0, 0, rz);
  const cyl = (b: Parts, m: typeof wood, a: number, r: number, h: number, x: number, y: number, z: number, rz = 0) =>
    part(b, m, new T.CylinderGeometry(a, r, h, 16), x, y, z, 0, 0, rz);

  // Runder Hocker mit gekreuzten Streben, separat von der Spieluhr treffbar ist er nicht.
  cyl(body, dark, .224, .206, .055, 0, -.0275, 0);
  for (const x of [-.118, .118]) for (const z of [-.105, .105]) {
    const leg = new T.CylinderGeometry(.026, .019, .537, 10);
    part(body, dark, leg, x, -.309, z, -z * 1.22, 0, x * 1.05);
  }
  box(body, dark, .335, .031, .031, 0, -.38, 0);
  box(body, dark, .031, .031, .308, 0, -.38, 0);
  // Offener Korpus mit versenkter Drehscheibe; der Deckel schließt bündig.
  box(body, dark, .38, .025, .276, 0, .016, 0);
  box(body, wood, .362, .039, .259, 0, .047, 0);
  for (const x of [-.171, .171]) box(body, wood, .021, .112, .26, x, .088, 0);
  for (const z of [-.12, .12]) box(body, wood, .342, .112, .021, 0, .088, z);
  box(body, brass, .333, .005, .002, 0, .049, .131);
  box(body, brass, .028, .037, .008, 0, .115, .134);
  box(body, dark, .005, .011, .004, 0, .114, .139);
  cyl(body, red, .125, .125, .008, 0, .072, 0);
  cyl(body, brass, .06, .06, .015, 0, .081, 0);
  mount(body, root);

  const lid = new T.Group(); lid.name = 'musikspieluhr-deckel';
  lid.position.set(0, .145, -.128); root.add(lid);
  box(cap, wood, .375, .029, .274, 0, .015, .128);
  box(cap, dark, .351, .009, .249, 0, .034, .128);
  for (const x of [-.164, .164]) box(cap, brass, .004, .002, .229, x, .039, .128);
  for (const z of [.015, .241]) box(cap, brass, .329, .002, .004, 0, .039, z);
  part(cap, brass, new T.BoxGeometry(.046, .003, .046), 0, .04, .128, 0, Math.PI / 4);
  box(cap, red, .295, .004, .203, 0, -.002, .128);
  mount(cap, lid);

  const crank = new T.Group(); crank.name = 'musikspieluhr-kurbel';
  crank.position.set(.182, .089, 0); root.add(crank);
  cyl(handle, brass, .009, .009, .041, .018, 0, 0, Math.PI / 2);
  box(handle, brass, .014, .047, .011, .04, .019, 0);
  cyl(handle, brass, .011, .011, .031, .056, .04, 0, Math.PI / 2);
  mount(handle, crank);

  const figure = new T.Group(); figure.name = 'musikspieluhr-nikolaus';
  root.add(figure);
  cyl(saint, brass, .044, .049, .014, 0, .007, 0);
  cyl(saint, red, .033, .045, .081, 0, .054, 0);
  box(saint, brass, .012, .075, .006, 0, .056, .037);
  part(saint, ivory, new T.SphereGeometry(.027, 12, 8), 0, .111, .003);
  part(saint, ivory, new T.ConeGeometry(.022, .044, 12), 0, .087, .016, Math.PI);
  // Mitra mit eingelegtem Kreuz; der goldene Stab macht die Figur als Nikolaus lesbar.
  part(saint, red, new T.CylinderGeometry(0, .029, .048, 4), 0, .148, 0, 0, Math.PI / 4);
  box(saint, brass, .005, .027, .005, 0, .141, .016);
  box(saint, brass, .017, .005, .005, 0, .145, .016);
  cyl(saint, brass, .0038, .0038, .12, -.046, .08, .021);
  part(saint, brass, new T.TorusGeometry(.012, .0034, 6, 12, Math.PI * 1.64), -.034, .14, .021, 0, 0, 2);
  mount(saint, figure);
  figure.visible = false;

  const hit = new T.Mesh(new T.BoxGeometry(.43, .22, .31), new T.MeshBasicMaterial({ visible: false }));
  hit.position.y = .109; root.add(hit);
  return { root, hit, lid, crank, figure, brass };
}
