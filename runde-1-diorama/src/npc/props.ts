import { ConeGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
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
  nose.position.set(0, 1.39, .33);
  character.root.add(nose);
  return (show) => { nose.visible = show; };
}

export function cinnamonProp() {
  const root = new Group();
  const jar = new Mesh(new CylinderGeometry(.21, .22, .39, 10), new MeshStandardMaterial({ color: 0xb77641, emissive: 0x59351c }));
  const lid = new Mesh(new CylinderGeometry(.24, .24, .09, 10), new MeshStandardMaterial({ color: 0xe9c575 }));
  const band = new Mesh(new CylinderGeometry(.218, .222, .11, 10), new MeshStandardMaterial({ color: 0xf2dfa8 }));
  jar.position.y = .22; lid.position.y = .44; band.position.y = .23;
  root.add(jar, lid, band);
  return root;
}
