// World (Besitz: r2/world). Graybox-Platzhalter vom Lead – wird durch die echte Stube ersetzt.
// Vertrag: createWorld(ctx) → World mit genau den 5 PresentHandles aus config/layout PRESENTS.
import * as THREE from 'three';
import { PRESENTS, ROOM, TREE, WINDOW } from '../config/layout';
import type { Ctx, GameId, World } from '../core/types';
import { createPresent } from './presents';

export function createWorld(ctx: Ctx): World {
  const { scene } = ctx;
  scene.background = new THREE.Color(0x120b08);
  scene.add(new THREE.HemisphereLight(0x8899bb, 0x3a2414, 0.35));
  const warm = new THREE.PointLight(0xffb066, 18, 8, 2);
  warm.position.set(TREE.position[0] + 0.3, 1.4, TREE.position[2] + 0.5);
  warm.castShadow = true;
  scene.add(warm);
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x6b4a36, roughness: 0.9 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.width, ROOM.depth), new THREE.MeshStandardMaterial({ color: 0x4a2e1c, roughness: 0.7 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.width, ROOM.height), wallMat);
  back.position.set(0, ROOM.height / 2, -ROOM.depth / 2); scene.add(back);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(WINDOW.width, WINDOW.height), new THREE.MeshBasicMaterial({ color: 0x1b2b4a }));
  win.position.set(WINDOW.center[0], WINDOW.center[1], WINDOW.center[2] + 0.01); scene.add(win);
  const tree = new THREE.Mesh(new THREE.ConeGeometry(0.75, TREE.height, 12), new THREE.MeshStandardMaterial({ color: 0x1d4a2a }));
  tree.position.set(TREE.position[0], TREE.height / 2 + 0.1, TREE.position[2]); tree.castShadow = true; scene.add(tree);
  const presents = PRESENTS.map(p => createPresent(p.id as GameId, p));
  for (const p of presents) scene.add(p.root);
  return { presents, update() {} };
}
