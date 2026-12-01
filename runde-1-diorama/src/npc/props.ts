import { ConeGeometry, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import type { Character } from './behavior';

export function carrotProp(length: number, green: boolean) {
  const root = new Group();
  const carrot = new Mesh(new ConeGeometry(length * .245, length, 8), new MeshStandardMaterial({ color: 0xf4862f, emissive: 0x4d2007 }));
  carrot.rotation.x = Math.PI / 2;
  root.add(carrot);
  if (green) {
    const leaf = new Mesh(new ConeGeometry(length * .16, length * .35, 5), new MeshStandardMaterial({ color: 0x5ca944 }));
    leaf.position.set(0, length * .08, -length * .5); leaf.rotation.x = -1;
    root.add(leaf);
  }
  return root;
}

export function snowmanNose(character: Character): (show: boolean) => void {
  const controls = (character as Character & { controls?: { setNose?(on: boolean): void } }).controls;
  if (controls?.setNose) return (show) => controls.setNose?.(show);
  const nose = carrotProp(.32, false);
  nose.position.copy(new Vector3(0, 1.39, .33));
  character.root.add(nose);
  return (show) => { nose.visible = show; };
}
