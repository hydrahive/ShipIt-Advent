import * as T from 'three';
import { bindFigureMotion } from './figure-motion';
import { attachWorldModel } from './models';
import type { Built } from '../core/types';
import { ball, box, Cutouts, cylinder, pose } from './craft';

type Mode = 'idle' | 'walk' | 'run' | 'wave' | 'give' | 'jump';
const red = 0xb43644, trim = 0xf3e5d6, dark = 0x40313b, skin = 0xefb694, gold = 0xe9b264;

/** Nikolaus, 1,8 m in Ruhe, Füße bei y=0 und Gesicht nach +z. */
function buildLegacySanta(): Built & { animate(mode: Mode, speed: number, t: number): void } {
  const root = new T.Group(); root.name = 'santa';
  const coat = pose(0, .61, 0); coat.name = 'santa-coat'; root.add(coat);
  const tail = new Cutouts();
  tail.add(cylinder(.255, .33, .61).scale(1, 1, .77), red, 0, .317, 0);
  tail.add(cylinder(.333, .328, .085).scale(1, 1, .78), trim, 0, .047, 0);
  tail.add(cylinder(.301, .31, .092).scale(1, 1, .81), dark, 0, .26, 0);
  tail.add(box(.111, .10, .032), gold, 0, .26, .256);
  tail.add(box(.057, .055, .007), dark, 0, .26, .276);
  for (const y of [.365, .459]) tail.add(ball(.029).scale(1, 1, .44), gold, 0, y, .225);
  for (let i = 0; i < 10; i++) tail.add(box(.013, .023, .009).rotateZ(-.35), 0xf7a480,
    -.16, .105 + i * .043, .193 - i * .0035);
  tail.add(cylinder(.127, .265, .13).scale(1, 1, .81), trim, 0, .604, 0);
  tail.finish(coat).castShadow = true;

  const head = pose(0, .623, .015); head.name = 'santa-head'; coat.add(head);
  const face = new Cutouts();
  face.add(ball(.196).scale(1, 1.08, .86), skin, 0, .166, 0);
  for (const s of [-1, 1]) {
    face.add(ball(.055).scale(.73, 1, .57), skin, s * .18, .16, 0);
    face.add(ball(.021).scale(.65, 1, .65), dark, s * .069, .214, .146);
    face.add(ball(.038).scale(1, .35, .50).rotateZ(s * -.13), trim, s * .075, .249, .146);
    face.add(ball(.038).scale(1, .63, .42), 0xea8b7b, s * .121, .163, .132);
    face.add(ball(.069).scale(1.13, .52, .6).rotateZ(s * -.28), 0xfff0de, s * .055, .128, .168);
  }
  face.add(ball(.047).scale(1.02, .87, .97), 0xe89c7e, 0, .169, .182);
  // Aufgeraute Watte: versetzte, sich leicht überlappende Bäusche.
  for (let i = 0; i < 9; i++) {
    const s = i - 4, a = Math.abs(s);
    face.add(ball(.081 - a * .004).scale(.92, 1.15, .81), i % 2 ? trim : 0xe5d6c9,
      s * .036, .038 + .0034 * a ** 2, .14 - a * .013);
  }
  face.add(ball(.084).scale(.85, 1.19, .74), trim, .008, -.018, .153);
  face.add(cylinder(.18, .205, .064).scale(1, 1, .88), trim, 0, .306, 0);
  face.add(cylinder(.082, .176, .145, 10).scale(1, 1, .89).rotateZ(.30), red, -.018, .395, -.002);
  face.add(cylinder(.014, .085, .108, 9).rotateZ(.78), 0x9e3045, -.083, .461, -.004);
  face.add(ball(.060), trim, -.132, .507, -.004);
  face.finish(head).castShadow = true;

  const sack = pose(.15, .294, -.266); sack.rotation.z = -.16; sack.name = 'santa-sack'; coat.add(sack);
  const jute = new Cutouts();
  jute.add(ball(.285).scale(.83, 1.18, .66), 0xaa754e, 0, .057, -.025);
  jute.add(ball(.199).scale(.87, 1.16, .73), 0xb6865b, -.012, .205, -.031);
  jute.add(cylinder(.105, .055, .105, 8), 0xbc8e61, -.014, .402, -.032);
  jute.add(cylinder(.061, .067, .022, 10), gold, -.014, .36, -.032);
  for (let i = 0; i < 7; i++) jute.add(box(.015, .027, .007).rotateZ(.4), 0xe1b18a,
    -.071 + i * .025, .04 + .077 * Math.sin(i * .49), -.199 + Math.abs(i - 3) * .004);
  jute.finish(sack).castShadow = true;

  const arms: T.Object3D[] = [], legs: T.Object3D[] = [];
  for (const side of [-1, 1]) {
    const arm = pose(side * .255, .54, 0); arm.name = side < 0 ? 'santa-arm-left' : 'santa-arm-right'; coat.add(arm); arms.push(arm);
    const sleeve = new Cutouts();
    sleeve.add(ball(.126).scale(1, 1.16, .94), red, 0, -.048, 0);
    sleeve.add(cylinder(.118, .088, .255).scale(1, 1, .91), red, 0, -.167, 0);
    sleeve.add(cylinder(.097, .097, .073), trim, 0, -.295, 0);
    sleeve.add(ball(.085).scale(.96, 1.06, .83), dark, 0, -.371, .01);
    sleeve.add(ball(.046), dark, -side * .055, -.354, .043);
    sleeve.finish(arm).castShadow = true;
    const leg = pose(side * .148, .645, 0); leg.name = side < 0 ? 'santa-leg-left' : 'santa-leg-right'; root.add(leg); legs.push(leg);
    const pants = new Cutouts();
    pants.add(cylinder(.127, .095, .47), 0x754054, 0, -.226, 0);
    pants.add(cylinder(.107, .101, .19), dark, 0, -.456, 0);
    pants.add(ball(1).scale(.117, .101, .184), dark, 0, -.531, .055);
    pants.add(box(.218, .039, .297), 0x352938, 0, -.6255, .043);
    pants.finish(leg).castShadow = true;
  }
  const gift = pose(0, -.422, .07); gift.name = 'santa-gift'; arms[1].add(gift);
  const giftPieces = new Cutouts();
  giftPieces.add(box(.183, .16, .181), 0x3c7c75, 0, 0, 0);
  giftPieces.add(box(.04, .166, .187), gold, 0, 0, 0);
  giftPieces.add(box(.189, .165, .042), gold, 0, 0, 0);
  giftPieces.finish(gift);

  const animate = (mode: Mode, speed: number, t: number) => {
    const run = mode === 'run', moving = run || mode === 'walk';
    const effort = moving ? T.MathUtils.clamp(speed, .35, 1) : 0;
    const phase = t * (run ? 11.6 : 8.6), swing = Math.sin(phase) * (run ? .83 : .58) * effort;
    const bob = moving ? Math.abs(Math.sin(phase)) * .055 * effort : Math.sin(t * 2.8) * .012;
    coat.position.y = .61 + bob;
    coat.rotation.set(run ? .13 : moving ? .055 : 0, Math.sin(phase) * .059 * effort, 0);
    head.rotation.set(-coat.rotation.x * .60, Math.sin(t * 1.3) * .065, 0);
    sack.rotation.x = Math.cos(phase) * .16 * effort;
    arms.forEach((arm, i) => arm.rotation.set((i ? swing : -swing) * .86, 0, i ? .15 : -.15));
    legs.forEach((leg, i) => leg.rotation.set(i ? -swing : swing, 0, 0));
    gift.visible = mode === 'give';
    if (mode === 'wave') {
      arms[1].rotation.set(-.34, .18, 2.45 + Math.sin(t * 9) * .26);
      head.rotation.z = -.095;
    } else if (mode === 'give') {
      arms[1].rotation.set(-1.27 + .11 * Math.sin(t * 5), -.12, .13);
      head.rotation.x = .18;
    } else if (mode === 'jump') {
      arms.forEach((arm, i) => arm.rotation.set(-.86, 0, i ? .59 : -.59));
      legs[0].rotation.x = -.35; legs[1].rotation.x = .26;
    }
  };
  animate('idle', 0, 0);
  return { root, animate };
}

export function buildSanta(): Built & { animate(mode: Mode, speed: number, t: number): void } {
  const fallback = buildLegacySanta();
  const root = new T.Group(); root.name = 'santa';
  fallback.root.name = 'santa-fallback'; root.add(fallback.root);
  let rig: ReturnType<typeof bindFigureMotion> | undefined;
  const prop = fallback.root.getObjectByName('santa-gift')!.clone(true);
  prop.visible = false; root.add(prop);
  let current: [Mode, number, number] = ['idle', 0, 0];
  function animate(mode: Mode, speed: number, t: number) {
    current = [mode, speed, t];
    if (!rig) { fallback.animate(mode, speed, t); return; }
    const running = mode === 'run', moving = mode === 'walk' || running;
    rig.motion.set(t, moving ? T.MathUtils.clamp(speed, .35, 1) : 0, running ? 11.6 : 8.6, 0);
    rig.gesture.set(0, mode === 'jump' ? 1 : 0, mode === 'give' ? 1 : 0, mode === 'wave' ? 1 : 0);
    prop.visible = mode === 'give';
    if (prop.visible) prop.position.set(.02, .94 + .011 * Math.sin(t * 5), .37);
  }
  attachWorldModel('santa', root, group => { rig = bindFigureMotion(group, 'santa'); fallback.root.visible = false; animate(...current); });
  return { root, animate };
}
