import * as T from 'three';
import { ball, box, Cutouts, cylinder, pose } from './craft';

type Point = [number, number, number];
export function dowel(a: Point, b: Point, radius: number) {
  const from = new T.Vector3(...a), to = new T.Vector3(...b);
  const axis = to.clone().sub(from);
  const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.clone().normalize());
  return cylinder(radius, radius, axis.length(), 7).applyQuaternion(q).translate(...from.lerp(to, .5).toArray());
}

/** Gelenke an Schulter/Hüfte, Kopf am Halsansatz; alles im Maßstab der Pferche. */
export function reindeer(harness = false) {
  const root = new T.Group();
  const tan = 0xb57851, cream = 0xf0d4ad, dark = 0x47343a, red = 0xbb323e;
  const torso = new Cutouts();
  torso.add(ball(1).scale(.39, .39, .82), tan, 0, 1.03, -.09);
  torso.add(ball(1).scale(.24, .24, .62), cream, 0, .85, -.02);
  torso.add(ball(.21).scale(.7, 1, 1.4).rotateX(.48), 0x915e46, 0, 1.22, -.82);
  if (harness) {
    torso.add(new T.TorusGeometry(.37, .055, 5, 14), red, 0, 1.025, .24);
    torso.add(box(.17, .14, .12), 0xe7b24e, 0, 1.4, .24);
    torso.add(ball(.095), 0xe7b24e, 0, 1.17, .705);
  }
  torso.finish(root);
  const head = pose(0, 1.09, .42); root.add(head);
  const face = new Cutouts();
  face.add(ball(1).scale(.25, .48, .25).rotateX(.36), tan, 0, .3, .11);
  face.add(ball(1).scale(.25, .29, .33), tan, 0, .65, .25);
  face.add(ball(1).scale(.19, .145, .26), cream, 0, .53, .49);
  face.add(ball(.103).scale(1.13, .78, .68), dark, 0, .57, .705);
  for (const s of [-1, 1]) {
    face.add(ball(.066), dark, s * .195, .719, .437);
    face.add(ball(.024), 0xfff0da, s * .236, .744, .464);
    face.add(ball(1).scale(.10, .225, .063).rotateZ(-s * .9), tan, s * .255, .846, .117);
    face.add(ball(1).scale(.056, .15, .026).rotateZ(-s * .9), 0xe3aa91, s * .291, .88, .163);
    const a: Point = [s * .134, .832, .13], b: Point = [s * .278, 1.14, -.035];
    face.add(dowel(a, b, .053), cream, 0, 0, 0);
    face.add(dowel(b, [s * .347, 1.46, -.19], .044), cream, 0, 0, 0);
    face.add(dowel(b, [s * .39, 1.31, .12], .037), cream, 0, 0, 0);
    face.add(dowel([s * .184, .94, .08], [s * .16, 1.18, .24], .036), cream, 0, 0, 0);
  }
  if (harness) face.add(new T.TorusGeometry(.159, .027, 5, 12).scale(1.18, .83, 1), red, 0, .54, .58);
  face.finish(head);
  const legs = Array.from({ length: 4 }, (_, i) => {
    const pivot = pose(i % 2 ? .232 : -.232, .88, i < 2 ? .43 : -.51);
    const upper = new Cutouts();
    upper.add(cylinder(.076, .105, .53, 7), tan, 0, -.26, 0);
    upper.finish(pivot); root.add(pivot);
    const knee = pose(0, -.51, 0); pivot.add(knee);
    const shin = new Cutouts();
    shin.add(cylinder(.066, .078, .27, 7), cream, 0, -.13, 0);
    shin.add(box(.16, .15, .23), dark, 0, -.295, .035);
    shin.finish(knee);
    return pivot;
  });
  return { root, head, legs, run(phase: number, strength: number, idle: number) {
    root.position.y = Math.abs(Math.sin(phase)) * .16 * strength;
    legs.forEach((leg, i) => {
      const p = phase + (i === 0 || i === 3 ? 0 : Math.PI);
      leg.rotation.x = Math.sin(p) * .37 * strength;
      leg.children[1].rotation.x = -Math.max(0, Math.cos(p)) * (i < 2 ? .72 : -.61) * strength;
    });
    head.rotation.x = Math.sin(phase * 2 + .4) * .17 * strength + idle * (1 - strength) * .055;
  } };
}
