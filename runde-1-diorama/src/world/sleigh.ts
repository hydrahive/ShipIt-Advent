import * as T from 'three';
import type { Built } from '../core/types';
import { ball, box, Cutouts, cylinder, pose } from './craft';
import { dowel, reindeer } from './reindeer';

const red = 0xb92f40, gold = 0xe9b768;
const ribbon = (points: number[][], width: number) => new T.TubeGeometry(
  new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z))), 20, width, 6, false);

export function buildSleigh(): Built & { setRun(speed: number, t: number): void } {
  const root = new T.Group(); root.name = 'sleigh';
  const shell = new Cutouts();
  for (let i = 0; i < 5; i++) shell.add(box(.391, .19, 3.06), i % 2 ? 0x973340 : red, (i - 2) * .4, .49, -.1);
  shell.add(box(1.83, .19, .61), 0xf2bc73, 0, .82, -.52);
  shell.add(box(1.91, .84, .19).rotateX(-.14), 0x8e2537, 0, 1, -1.62);
  shell.add(box(1.96, .38, .16).rotateX(.23), red, 0, .71, 1.44);
  const cut = new T.Shape();
  cut.moveTo(-1.68, .47); cut.lineTo(1.43, .47); cut.quadraticCurveTo(1.77, .57, 1.72, 1.33);
  cut.quadraticCurveTo(1.04, .82, .25, .83); cut.quadraticCurveTo(-.92, .8, -1.68, 1.52); cut.closePath();
  for (const x of [-1, 1]) {
    shell.add(new T.ExtrudeGeometry(cut, { depth: .105, bevelEnabled: false }).rotateY(-Math.PI / 2), red, x + .0525, 0, 0);
    shell.add(ribbon([[x, 1.5, -1.66], [x, 1.02, -.89], [x, .85, .23], [x, .96, 1.12], [x, 1.31, 1.7]], .036), gold, 0, 0, 0);
    shell.add(ribbon([[x, .26, -1.99], [x, .1, -1.57], [x, .077, .57], [x, .19, 1.68], [x, .57, 1.99], [x, .86, 1.93]], .077), gold, 0, 0, 0);
    for (const z of [-1.12, .95]) shell.add(box(.16, .42, .17).rotateX(-.2), 0x803e36, x, .29, z);
    for (let i = 0; i < 6; i++) shell.add(ball(.035), gold, x * 1.065, .59, -1.35 + i * .48);
  }
  shell.add(ball(1).scale(.61, .65, .51).rotateZ(-.18), 0xa68059, .25, 1, -1.2);
  shell.add(cylinder(.13, .24, .23, 8).rotateZ(-.23), 0xbd9663, .37, 1.62, -1.26);
  shell.add(new T.TorusGeometry(.16, .028, 6, 12).rotateX(Math.PI / 2).rotateZ(-.23), 0xd7b27c, .35, 1.56, -1.26);
  for (const [x, z, c] of [[-.55, -1.19, 0x366e68], [-.46, -1.51, 0x6595b6]]) {
    shell.add(box(.39, .5, .37).rotateZ(.12), c, x, .82, z);
    shell.add(box(.086, .51, .38).rotateZ(.12), gold, x, .82, z);
  }
  shell.finish(root).castShadow = true;
  const anchors: Record<string, T.Vector3> = { seat: new T.Vector3(0, 2.2, -.4) };
  const lines = new Cutouts();
  const team = Array.from({ length: 4 }, (_, i) => {
    const x = i % 2 ? .83 : -.83, z = 3.5 + Math.floor(i / 2) * 2.4;
    const hitch = pose(x, 0, z); hitch.name = `sleigh-reindeer:${i}`; root.add(hitch);
    const deer = reindeer(true); hitch.add(deer.root);
    lines.add(ribbon([[x * .74, .82, 1.45], [x * 1.5, .66, 2.3], [x * 1.54, .72, z - .62], [x * 1.38, 1.02, z + .26]], .026), 0xa73041, 0, 0, 0);
    const rein = new T.Mesh(cylinder(.028, .028, 1, 6), new T.MeshStandardMaterial({ color: red }));
    hitch.add(rein);
    const from = new T.Vector3(x * .38, 1.02, .26);
    const trail = anchors[`trail:${i}`] = new T.Vector3();
    const hoof = deer.legs[i % 2 + 2];
    return { deer, hitch, from, rein, trail, hoof };
  });
  lines.add(dowel([-.85, .66, 1.48], [.85, .66, 1.48], .063), gold, 0, 0, 0);
  lines.finish(root);
  const axis = new T.Vector3(0, 1, 0), to = new T.Vector3(), delta = new T.Vector3();
  function setRun(speed: number, t: number) {
    const amount = T.MathUtils.clamp(speed, 0, 1);
    team.forEach(({ deer, hitch, from, rein, trail, hoof }, i) => {
      deer.run(t * 9 + i * 1.1, amount, Math.sin(t * 2.1 + i));
      // Lokale Gelenkmatrizen statt Weltkoordinaten, damit auch unter Roll/Yaw stabil.
      deer.head.updateMatrix(); deer.root.updateMatrix(); hoof.updateMatrix();
      to.set(i % 2 ? .18 : -.18, .54, .58).applyMatrix4(deer.head.matrix).applyMatrix4(deer.root.matrix);
      delta.subVectors(to, from);
      rein.position.copy(from).lerp(to, .5); rein.scale.y = delta.length();
      rein.quaternion.setFromUnitVectors(axis, delta.normalize());
      trail.set(0, -.88, .035).applyMatrix4(hoof.matrix).applyMatrix4(deer.root.matrix).add(hitch.position);
    });
  }
  setRun(0, 0);
  return { root, anchors, setRun };
}
