// Päckchen (Besitz: r2/world). Platzhalter mit korrektem Vertrag: Deckel-Pivot an Hinterkante, Schleife separat.
import * as THREE from 'three';
import type { GameId, PresentHandle } from '../core/types';

interface Spec { position: readonly number[]; size: readonly number[]; color: number; ribbon: number }

export function createPresent(id: GameId, spec: Spec): PresentHandle {
  const [w, h, d] = spec.size;
  const root = new THREE.Group(); root.name = `present-${id}`;
  root.position.set(spec.position[0], spec.position[1], spec.position[2]);
  const paper = new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.55, emissive: new THREE.Color(spec.color), emissiveIntensity: 0 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: spec.ribbon, roughness: 0.3, metalness: 0.4 });
  const lidH = h * 0.18;
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h - lidH, d), paper);
  body.position.y = (h - lidH) / 2; body.castShadow = body.receiveShadow = true; root.add(body);
  const lid = new THREE.Group(); lid.name = 'lid'; lid.position.set(0, h - lidH, -d / 2 - 0.005); root.add(lid);
  const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(w * 1.04, lidH, d * 1.04), paper);
  lidMesh.position.set(0, lidH / 2, d / 2 + 0.005); lidMesh.castShadow = true; lid.add(lidMesh);
  const bow = new THREE.Group(); bow.name = 'bow'; bow.position.set(0, lidH, d / 2 + 0.005); lid.add(bow);
  for (const s of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(w * 0.13, w * 0.03, 8, 16), ribbonMat);
    loop.position.x = s * w * 0.12; loop.rotation.y = Math.PI / 2; loop.position.y = w * 0.1; bow.add(loop);
  }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(w * 0.12), new THREE.MeshStandardMaterial({ color: 0xffd34d, emissive: 0xffb300, emissiveIntensity: 1.5 }));
  star.position.y = h + w * 0.35; star.visible = false; root.add(star);
  const box = new THREE.Box3().setFromObject(root);
  return {
    id, root, lid, bow, size: box.getSize(new THREE.Vector3()),
    topCenter: () => root.localToWorld(new THREE.Vector3(0, h, 0)),
    setGlow: v => { paper.emissiveIntensity = 0.35 * v; },
    setStar: on => { star.visible = on; },
  };
}
