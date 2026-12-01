import * as T from 'three';
import type { Built } from '../core/types';
import { ball, box, Cutouts, cylinder, pose } from './craft';
import { bindFigureMotion } from './figure-motion';
import { attachWorldModel, type WorldModel } from './models';
import { dowel, reindeer } from './reindeer';

type Kind = 'child' | 'baker' | 'elf' | 'snowman' | 'singer' | 'reindeer' | 'villager';
type Mode = 'idle' | 'walk' | 'talk' | 'laugh' | 'run' | 'sing';
type NoseControl = { setNose(on: boolean): void };
type Character = Built & { lookAtPlayer?(position: T.Vector3 | null, dt: number): void; animate(mode: Mode, t: number): void; controls?: NoseControl };
const costumes = {
  child:    { size: .73, coat: 0x508197, trim: 0xffc265, hat: 0xedb34f, skin: 0xbb785a },
  baker:    { size: 1.02, coat: 0xa45552, trim: 0xf0dcbc, hat: 0xf8e8d0, skin: 0xd39473 },
  elf:      { size: .82, coat: 0x54826a, trim: 0xf1ba67, hat: 0x43765f, skin: 0xe9aa7f },
  singer:   { size: 1.03, coat: 0x61547e, trim: 0xf4d9b2, hat: 0x665076, skin: 0x9a614b },
  villager: { size: 1, coat: 0xaf773e, trim: 0x78a5a4, hat: 0x825c43, skin: 0xe8a886 },
};
const dark = 0x3c3036, wool = 0xf4e4cc;

function face(pieces: Cutouts, y: number, x: number, z: number, color: number) {
  for (const sign of [-1, 1]) {
    pieces.add(ball(.027).scale(.82, 1.25, .75), dark, x + sign * .095, y, z);
    pieces.add(ball(.009), wool, x + sign * .09, y + .009, z + .017);
    pieces.add(ball(.04).scale(1.13, .57, .33), color, x + sign * .133, y - .066, z - .024);
  }
}
function mouth(parent: T.Object3D, y: number, z: number) {
  const m = new Cutouts();
  m.add(ball(.058).scale(1, .54, .24), 0x6a3b3d, 0, 0, 0);
  m.add(ball(.027).scale(1, .5, .28), 0xd97d76, 0, -.014, .01);
  const hinge = pose(0, y, z); hinge.name = 'mouth'; parent.add(hinge); m.finish(hinge);
  return hinge;
}
function expression(mode: Mode, t: number) {
  const vocal = mode === 'talk' || mode === 'laugh' || mode === 'sing';
  const rate = mode === 'sing' ? 8 : mode === 'laugh' ? 17 : 12;
  return vocal ? .62 + .61 * Math.abs(Math.sin(t * rate)) : .33;
}
function snowman(): Character & { controls: NoseControl } {
  const root = new T.Group(); root.name = 'character:snowman';
  const torso = pose(0, 0, 0); root.add(torso);
  const body = new Cutouts();
  body.add(ball(1).scale(.46, .42, .42), 0xe5edf5, 0, .42, 0);
  body.add(ball(1).scale(.34, .35, .35), 0xf0f0eb, 0, .91, .004);
  body.add(new T.TorusGeometry(.29, .064, 6, 14).rotateX(Math.PI / 2), 0xb83f54, 0, 1.174, 0);
  body.add(box(.14, .44, .09).rotateZ(.27), 0xb83f54, .14, .98, .314);
  for (let i = 0; i < 3; i++) body.add(box(.028, .082, .05).rotateZ(.27), wool, .17 + i * .04, .766, .319);
  for (const [y, z] of [[.5, .413], [.72, .362], [.95, .349]]) body.add(ball(.055), dark, -.04, y, z);
  body.finish(torso);
  const arms = [-1, 1].map(s => {
    const pivot = pose(s * .28, 1.02, 0); torso.add(pivot);
    const twig = new Cutouts();
    twig.add(dowel([0, 0, 0], [s * .52, .23, .04], .031), 0x825b46, 0, 0, 0);
    twig.add(dowel([s * .42, .185, .031], [s * .46, .36, .12], .022), 0x9f6c51, 0, 0, 0);
    twig.add(dowel([s * .45, .2, .03], [s * .57, .12, .15], .019), 0x9f6c51, 0, 0, 0);
    twig.finish(pivot); return pivot;
  });
  const head = pose(0, 1.18, 0); torso.add(head);
  const snow = new Cutouts();
  snow.add(ball(1).scale(.278, .293, .278), 0xf5eee0, 0, .226, 0);
  face(snow, .268, 0, .253, 0xdc9c97);
  snow.add(cylinder(.307, .31, .06, 14).rotateZ(-.13), 0x4c5868, 0, .425, 0);
  snow.add(cylinder(.194, .211, .238, 12).rotateZ(-.13), 0x4c5868, .019, .548, 0);
  snow.add(cylinder(.214, .22, .068, 12).rotateZ(-.13), 0x5d8288, .01, .467, 0);
  snow.add(ball(.074).scale(.82, .68, 1), 0xb83f54, .14, .505, .172);
  snow.finish(head);
  const carrot = new Cutouts();
  carrot.add(cylinder(.009, .067, .224, 8).rotateX(1.42), 0xe98b43, 0, .211, .378);
  const nose = carrot.finish(head); nose.name = 'carrot-nose';
  const lips = mouth(head, .121, .263);
  return { root, controls: { setNose(on) { nose.visible = on; } }, animate(mode, t) {
    const wave = Math.sin(t * (mode === 'run' ? 12 : mode === 'walk' ? 6 : 3.2));
    torso.position.y = mode === 'walk' || mode === 'run' ? Math.abs(wave) * .1 : 0;
    torso.rotation.z = wave * .048;
    head.rotation.x = wave * (mode === 'laugh' ? .19 : .05);
    arms.forEach((arm, i) => { arm.rotation.z = (i ? 1 : -1) * (mode === 'talk' || mode === 'sing' ? .22 + wave * .2 : wave * .08); });
    lips.scale.y = expression(mode, t);
  } };
}

function buildLegacyCharacter(kind: Kind): Character {
  if (kind === 'snowman') return snowman();
  if (kind === 'reindeer') {
    const deer = reindeer();
    const root = new T.Group(); root.name = 'character:reindeer'; root.add(deer.root); deer.root.scale.setScalar(.81);
    return { root, animate(mode, t) {
      deer.run(t * (mode === 'run' ? 10 : 6), mode === 'run' ? 1 : mode === 'walk' ? .55 : 0, Math.sin(t * 2));
      deer.head.rotation.y = Math.sin(t * 2.5) * (mode === 'talk' || mode === 'sing' ? .25 : .075);
      if (mode === 'laugh' || mode === 'sing') deer.head.rotation.x += Math.sin(t * 8) * .12;
    } };
  }
  const { size, coat, trim, hat, skin } = costumes[kind];
  const root = new T.Group(); root.name = `character:${kind}`;
  const rig = new T.Group(); root.add(rig); rig.scale.setScalar(size);
  const body = pose(0, 0, 0); rig.add(body);
  const jacket = new Cutouts();
  jacket.add(ball(1).scale(.32, .384, .203), coat, 0, .901, 0);
  jacket.add(cylinder(.263, .313, .19, 12).scale(1, 1, .63), coat, 0, .657, 0);
  jacket.add(cylinder(.305, .319, .073, 12).scale(1, 1, .65), trim, 0, .576, 0);
  jacket.add(new T.TorusGeometry(.155, .044, 6, 13).rotateX(Math.PI / 2), trim, 0, 1.224, 0);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    const a = i * .37 - 1.23;
    jacket.add(box(.036, .015, .015).rotateY(a), wool, s * .29 * Math.sin(a), .576, .207 * Math.cos(a));
  }
  if (kind === 'baker') {
    jacket.add(ball(1).scale(.217, .269, .054), wool, 0, .813, .18);
    jacket.add(box(.205, .161, .043), wool, 0, 1.05, .169);
    jacket.add(box(.155, .095, .028), 0xd5a696, .021, .772, .231);
  } else {
    for (const [y, z] of [[.753, .189], [.883, .211], [1.01, .205]]) jacket.add(ball(.034), trim, 0, y, z);
    if (kind === 'child' || kind === 'villager') {
      jacket.add(box(.121, .278, .06).rotateZ(-.19), trim, .109, 1.083, .17);
      for (let i = 0; i < 3; i++) jacket.add(box(.02, .08, .03).rotateZ(-.19), trim, .047 + i * .038, .936, .176);
    }
  }
  jacket.finish(body);
  const head = pose(0, 1.23, .021); body.add(head);
  const faceBatch = new Cutouts();
  faceBatch.add(ball(1).scale(.232, .25, .21), skin, 0, .22, 0);
  face(faceBatch, .233, 0, .19, 0xde8b82);
  faceBatch.add(ball(.049).scale(.88, .7, .85), skin, 0, .157, .206);
  for (const s of [-1, 1]) {
    faceBatch.add(ball(1).scale(.06, kind === 'elf' ? .106 : .069, .044).rotateZ(-s * .52), skin, s * .224, .229, -.014);
    if (kind === 'baker') faceBatch.add(ball(.095), 0x66504a, s * .192, .142, -.073);
  }
  if (kind === 'baker') {
    faceBatch.add(cylinder(.214, .199, .106), hat, 0, .43, 0);
    for (let i = 0; i < 5; i++) faceBatch.add(ball(.132), hat, .119 * Math.sin(i * 1.26), .532, .107 * Math.cos(i * 1.26));
    faceBatch.add(ball(.153), hat, 0, .557, 0);
  } else if (kind === 'elf') {
    faceBatch.add(cylinder(.009, .252, .377, 9).rotateZ(-.34), hat, .059, .541, -.015);
    faceBatch.add(ball(.074), trim, .117, .729, -.015);
    faceBatch.add(cylinder(.235, .253, .068, 10), trim, 0, .378, 0);
  } else if (kind === 'singer') {
    faceBatch.add(cylinder(.185, .243, .17, 12).rotateZ(.18), hat, 0, .427, -.028);
    faceBatch.add(cylinder(.247, .294, .055, 13).rotateZ(.15), trim, 0, .367, .012);
    faceBatch.add(ball(.062).scale(.7, 1, .65), 0xa54a64, -.18, .46, .115);
  } else {
    faceBatch.add(ball(1).scale(.246, .191, .22), hat, 0, .38, -.012);
    faceBatch.add(cylinder(.234, .251, .077), trim, 0, .341, 0);
    if (kind === 'child') faceBatch.add(ball(.079), wool, 0, .57, -.025);
    else for (const s of [-1, 1]) faceBatch.add(ball(.089).scale(.7, 1.25, .66), hat, s * .194, .272, -.059);
  }
  faceBatch.finish(head);
  const lips = mouth(head, .107, .193);
  const limbs = [-1, 1].map(s => {
    const arm = pose(s * .254, 1.104, .002); body.add(arm);
    const sleeve = new Cutouts();
    sleeve.add(cylinder(.104, .086, .347, 8), coat, 0, -.151, 0);
    sleeve.add(cylinder(.092, .087, .054, 8), trim, 0, -.32, 0);
    sleeve.add(ball(.077).scale(.94, 1.24, .81), kind === 'baker' || kind === 'singer' ? skin : trim, 0, -.392, .01);
    if (kind === 'singer' && s < 0) {
      sleeve.add(box(.298, .058, .214), 0x8e424d, .087, -.406, .077);
      sleeve.add(box(.276, .065, .188), wool, .087, -.407, .078);
      for (const x of [.02, .11]) for (let j = 0; j < 3; j++) sleeve.add(box(.064, .008, .01), 0x908176, x + .012, -.37, .052 + j * .035);
    }
    sleeve.finish(arm);
    const leg = pose(s * .138, .62, -.016); rig.add(leg);
    const upperLeg = new Cutouts();
    upperLeg.add(cylinder(.111, .091, .32, 8), kind === 'elf' ? 0x8f4e4c : 0x585360, 0, -.156, 0);
    upperLeg.finish(leg);
    const knee = pose(0, -.295, 0); leg.add(knee);
    const boot = new Cutouts();
    boot.add(cylinder(.094, .087, .154, 8), kind === 'elf' ? 0x8f4e4c : 0x585360, 0, -.064, 0);
    boot.add(ball(1).scale(.115, .121, .153), dark, 0, -.204, .041);
    boot.add(cylinder(.096, .112, .2, 8), dark, 0, -.129, .002);
    boot.add(box(.054, .036, .03), trim, 0, -.144, .088);
    boot.finish(knee);
    return { leg, knee, arm, s };
  });
  function animate(mode: Mode, t: number) {
    const move = mode === 'run' ? 1 : mode === 'walk' ? .64 : 0;
    const step = Math.sin(t * (move === 1 ? 12 : 7));
    const swell = Math.sin(t * 3);
    body.position.y = move ? Math.abs(step) * .059 * move : swell * .011;
    body.rotation.z = move ? step * .055 : swell * .026;
    head.rotation.x = mode === 'laugh' ? -.12 + .15 * Math.sin(t * 13) : swell * .048;
    head.rotation.y = mode === 'talk' || mode === 'sing' ? Math.sin(t * 2.1) * .14 : swell * .045;
    lips.scale.y = expression(mode, t);
    limbs.forEach(({ leg, knee, arm, s }) => {
      leg.rotation.x = -s * step * move * .50;
      knee.rotation.x = Math.max(0, s * Math.cos(t * (move === 1 ? 12 : 7))) * move * .78;
      arm.rotation.z = s * (.18 + (mode === 'laugh' ? .22 + swell * .08 : 0));
      arm.rotation.x = move ? -s * step * move * .71 : swell * .056;
      if (mode === 'talk' && s === 1) arm.rotation.x = -.52 + swell * .22;
      if (mode === 'sing' && s === 1) arm.rotation.x = -.62 + swell * .29;
      if (kind === 'singer' && s < 0) arm.rotation.x = -.89 + arm.rotation.x * .21;
    });
  }
  animate('idle', 0);
  return { root, animate };
}

const figureModels: Partial<Record<Kind, WorldModel>> = { child: 'child-b', singer: 'singer', villager: 'villager', baker: 'baker', snowman: 'snowman', elf: 'elf', reindeer: 'reindeer' };

/** Füße bei y=0, Gesicht +z. Ohne geladenes Modell bleibt die Ersatzfigur aktiv. */
export function buildCharacter(kind: 'snowman'): Character & { controls: NoseControl };
export function buildCharacter(kind: Kind, appearance?: 'villager'): Character;
export function buildCharacter(kind: Kind, appearance?: 'villager'): Character {
  const fallback = buildLegacyCharacter(kind);
  const root = new T.Group(); root.name = `character:${kind}`;
  fallback.root.name = `fallback:${kind}`; root.add(fallback.root);
  const id = kind === 'singer' && appearance === 'villager' ? figureModels.villager : figureModels[kind];
  let rig: ReturnType<typeof bindFigureMotion> | undefined;
  let nose: T.Mesh | undefined, noseOn = true;
  let snowBody: T.Group | undefined;
  const look = new T.Vector2(), local = new T.Vector3();
  const eyeHeight = kind === 'snowman' ? 1.24 : kind === 'child' ? 1.17 : kind === 'elf' ? 1.37 : 1.51;
  const headPivot = new T.Vector3(0, .61 * 1.85, 0);
  const noseRest = new T.Vector3();
  const verticalScreen = new T.Vector3(0, 0, 1), noseLean = new T.Quaternion();
  const neckRotation = new T.Euler(0, 0, 0, 'YXZ');
  function lookAtPlayer(target: T.Vector3 | null, dt: number) {
    let yaw = 0, pitch = 0;
    if (target) {
      root.worldToLocal(local.copy(target));
      const range = Math.hypot(local.x, local.z);
      if (range > .1 && range < 6) {
        const fade = 1 - T.MathUtils.smoothstep(range, 4.8, 6);
        yaw = T.MathUtils.clamp(Math.atan2(local.x, local.z), -.873, .873) * fade;
        pitch = T.MathUtils.clamp(-Math.atan2(local.y - eyeHeight, range), -.349, .349) * fade;
      }
    }
    look.set(T.MathUtils.damp(look.x, yaw, 7, dt), T.MathUtils.damp(look.y, pitch, 7, dt));
    rig?.look.copy(look);
  }
  let latest: [Mode, number] = ['idle', 0];
  const controls = kind === 'snowman' ? { setNose(on: boolean) {
    noseOn = on; fallback.controls?.setNose(on); if (nose) nose.visible = on;
  } } : undefined;
  function animate(mode: Mode, t: number) {
    latest = [mode, t];
    if (!rig) { fallback.animate(mode, t); return; }
    rig.motion.set(t, mode === 'run' ? 1 : mode === 'walk' ? .58 : 0, mode === 'run' ? 11 : 7.3, 0);
    rig.gesture.set(mode === 'sing' ? .74 : mode === 'laugh' ? .63 : mode === 'talk' ? .5 : 0, mode === 'sing' ? 1 : 0, 0, 0);
    if (snowBody && nose) {
      const lean = Math.sin(t * 2.4) * (.012 + .008 * rig.gesture.x);
      // Gleicher Pivot, gleiche Rotationsreihenfolge und Halsmaske wie im Schnee-Shader.
      const weight = T.MathUtils.smoothstep(noseRest.y / 1.85, .57, .645);
      neckRotation.set(look.y * weight, look.x * weight, 0, 'YXZ');
      nose.position.copy(noseRest).applyAxisAngle(verticalScreen, lean).sub(headPivot)
        .applyEuler(neckRotation).add(headPivot);
      nose.quaternion.setFromEuler(neckRotation).multiply(noseLean.setFromAxisAngle(verticalScreen, lean));
    }
  }
  if (id) attachWorldModel(id, root, group => {
    rig = bindFigureMotion(group, kind === 'reindeer' ? 'deer' : kind === 'snowman' ? 'snow' : kind === 'baker' || kind === 'singer' || kind === 'villager' ? 'resident' : 'human');
    if (kind === 'reindeer') group.scale.setScalar(.81);
    if (kind === 'snowman') {
      // Das separate Quest-Mesh benutzt dieselbe starre Bewegung wie sein Kopf.
      snowBody = new T.Group(); root.add(snowBody);
      nose = carrot(); nose.visible = noseOn; snowBody.add(nose);
      const muzzleY = 1.24;
      group.updateMatrixWorld(true);
      // Beim Cache-Treffer wie beim späten Einhängen ist group noch unparented.
      const ray = new T.Raycaster(new T.Vector3(0, muzzleY, 2), new T.Vector3(0, 0, -1));
      const hit = ray.intersectObject(group, true)[0];
      noseRest.set(0, muzzleY, (hit?.point.z ?? .22) + .079);
    }
    rig.look.copy(look);
    fallback.root.visible = false; animate(...latest);
  });
  return { root, controls, animate, get lookAtPlayer() { return rig && kind !== 'reindeer' ? lookAtPlayer : undefined; } };
}

function carrot() {
  const data = new Uint8Array(32 * 64);
  for (let i = 0; i < data.length; i++) {
    const y = Math.floor(i / 32), x = i % 32;
    data[i] = 126 + Math.sin(y * .91 + Math.sin(x * Math.PI / 16)) * 29 + ((i * 19) % 13);
  }
  const grooves = new T.DataTexture(data, 32, 64, T.RedFormat);
  grooves.wrapS = T.RepeatWrapping; grooves.magFilter = T.LinearFilter; grooves.needsUpdate = true;
  const m = new T.Mesh(cylinder(.011, .065, .228, 15).rotateX(1.47), new T.MeshStandardMaterial({
    color: 0xc36a27, roughness: .88, bumpMap: grooves, bumpScale: .021,
  }));
  m.name = 'model-carrot-nose'; m.position.set(0, 1.385, .321); m.castShadow = true;
  return m;
}
