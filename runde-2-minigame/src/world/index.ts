// World: Stube, Fenster und Päckchen; Baum und Kerzen bleiben über TreeHandle angebunden.
import * as THREE from 'three';
import { PRESENTS, ROOM, WINDOW } from '../config/layout';
import type { Ctx, World } from '../core/types';
import { addContactShadows } from './art/contact-shadows';
import { senderTag } from './art/gift-print';
import { alignWainscot, bakeInteriorFinish } from './art/interior-finish';
import { createFireplace } from './fireplace';
import { batchDetails, box, surface, timber } from './materials';
import { createPresent } from './presents';
import { createTree } from './tree';
import { createWindow } from './window';

export function createWorld(ctx: Ctx): World {
  const { scene } = ctx;
  const room = new THREE.Group(); room.name = 'stube'; scene.add(room);
  scene.background = new THREE.Color(0x140e0b);
  const ambient = new THREE.HemisphereLight(0xbbc5e1, 0xa07659, 1.04);
  room.add(ambient);
  // Breites, warmes Raumlicht und begrenzte Schattenfrustum nur um Baum/Teppich.
  const key = new THREE.DirectionalLight(0xffc28e, 2.45);
  key.position.set(-2.2, 3.08, 1.45);
  key.target.position.set(-.86, .28, -1.08);
  key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -2.4, right: 2.4, top: 2.25, bottom: -2.25, near: .2, far: 7.5 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = .018;
  key.shadow.bias = -.00023;
  key.shadow.radius = 2.1;
  room.add(key, key.target);
  const applyLightQuality = () => {
    const lowQuality = ctx.quality.level === 'low';
    ambient.intensity = lowQuality ? .76 : 1.04;
    const size = lowQuality ? 512 : 1024;
    if (key.shadow.mapSize.x === size) return;
    key.shadow.mapSize.set(size, size);
    // Three legt das Schattenziel nur neu an, wenn noch keines existiert.
    key.shadow.dispose();
    key.shadow.map = null;
    key.shadow.needsUpdate = true;
  };
  applyLightQuality();
  ctx.events.on('quality:change', applyLightQuality);

  const floorMat = new THREE.MeshStandardMaterial({
    map: surface('eiche', true, 4, 2.5), bumpMap: surface('eiche-relief', false, 4, 2.5),
    bumpScale: .018, roughness: .66, vertexColors: true,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.width, ROOM.depth, 48, 40), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; room.add(floor);
  bakeInteriorFinish(floor, 'ground');
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.78, 1.59, 22, 13), new THREE.MeshStandardMaterial({ map: surface('wollteppich'), roughness: 1, vertexColors: true }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(-1.04, .003, -.92); rug.receiveShadow = true; room.add(rug);

  bakeInteriorFinish(rug, 'ground');
  const plaster = new THREE.MeshStandardMaterial({
    bumpMap: surface('kalkputz-relief', false), bumpScale: .013, roughness: .94, vertexColors: true,
  });
  const smoothLime = new THREE.MeshStandardMaterial({ roughness: 1, vertexColors: true });
  const shell = (w: number, h: number, d: number, x: number, y: number, z: number, ceiling = false) => {
    const segments = (length: number) => Math.max(1, Math.ceil(length * 14));
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d, segments(w), segments(h), segments(d)),
      ceiling ? smoothLime : plaster);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    room.add(mesh);
    bakeInteriorFinish(mesh, ceiling ? 'ceiling' : 'wall');
  };
  const panel = timber(0x89664e);
  const rail = timber(0xb28564, 2);
  const [wx, wy, wz] = WINDOW.center;
  const l = wx - WINDOW.width / 2, r = wx + WINDOW.width / 2;
  const low = wy - WINDOW.height / 2, top = wy + WINDOW.height / 2;
  const half = ROOM.width / 2;
  const wallZ = wz - .065;
  shell(l + half, ROOM.height, .13, (l - half) / 2, ROOM.height / 2, wallZ);
  shell(half - r, ROOM.height, .13, (half + r) / 2, ROOM.height / 2, wallZ);
  shell(WINDOW.width, low, .13, wx, low / 2, wallZ);
  shell(WINDOW.width, ROOM.height - top, .13, wx, (ROOM.height + top) / 2, wallZ);
  for (const sign of [-1, 1]) {
    const x = sign * (half + .04);
    shell(.08, ROOM.height, ROOM.depth, x, ROOM.height / 2, 0);
    alignWainscot(box(room, panel, .03, .57, ROOM.depth, sign * half, .285, 0), true, sign < 0 ? .141 : .517);
    box(room, rail, .045, .045, ROOM.depth, sign * (half - .009), .575, 0);
    box(room, rail, .043, .092, ROOM.depth, sign * (half - .012), .046, 0);
  }
  alignWainscot(box(room, panel, ROOM.width, .57, .025, 0, .285, wz + .011), false, .391);
  box(room, rail, ROOM.width, .045, .060, 0, .575, wz + .021);
  box(room, rail, ROOM.width, .092, .058, 0, .046, wz + .026);
  box(room, rail, ROOM.width, .085, .13, 0, ROOM.height - .048, wz + .065);
  shell(ROOM.width, .085, ROOM.depth, 0, ROOM.height + .038, 0, true);

  batchDetails(room, [panel, rail]);
  const tickWindow = createWindow(room, ctx);
  const tickFire = createFireplace(room, ctx);
  const tree = createTree(ctx); scene.add(tree.root);
  const tag = senderTag();
  const presents = PRESENTS.map(p => createPresent(p.id, p, tag));
  for (const p of presents) scene.add(p.root);
  addContactShadows(room, presents);
  // Kurzer, einmaliger L4-Hinweis pro Ruhephase; Touch-Druck selbst steuert der Picker.
  let touch = navigator.maxTouchPoints > 0;
  let since = 0, now = 0;
  ctx.canvas.addEventListener('pointerdown', e => { touch = e.pointerType === 'touch'; since = now; });
  ctx.canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') touch = false; });
  return { presents, candles: tree.candles, update(dt, t) {
    now = t;
    if (!touch || ctx.state.current !== 'room') since = t;
    const idle = t - since;
    const hint = idle > 8 && idle < 8.85 ? .8 * Math.sin(Math.PI * (idle - 8) / .85) : 0;
    tree.update(dt, t);
    tickFire(t, hint);
    tickWindow(t, hint);
  } };
}
