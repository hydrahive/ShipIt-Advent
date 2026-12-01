import { FEATURES } from '../config/features';
import { wheelSite } from './waterWheel';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HAMLETS } from '../config/layout';
import type { Built } from '../core/types';
import { house, type WindowPool } from './houses';
import { outerTerrain } from './outerTerrain';

export function outerHouses(root: T.Group, anchors: NonNullable<Built['anchors']>, colliders: NonNullable<Built['colliders']>) {
  const sectors = [new Map<T.Material, T.BufferGeometry[]>(), new Map<T.Material, T.BufferGeometry[]>()];
  for (const h of HAMLETS) {
    const y = outerTerrain(h.x, h.z), angle = h.style === 'mill' ? Math.PI : Math.atan2(-h.x, -h.z);
    const wheel = FEATURES.kugelLeben && h.style === 'mill' ? wheelSite(h.z) : null;
    const group = house({ id: h.style === 'wood' ? 'house6' : 'house5' }, h.style, h.id, wheel ? {
      x: (h.x-wheel.x)/h.size, y: (wheel.y-y+.11)/h.size,
    } : undefined);
    group.position.set(h.x, y - .11, h.z);
    group.rotation.y = angle;
    group.scale.set(h.size, h.size * (h.style === 'barn' ? .85 : 1), h.size * (h.style === 'barn' ? 1.25 : 1));
    group.updateMatrixWorld(true);
    const sector = sectors[Number(h.x > 0)];
    for (const child of group.children) {
      if (!(child instanceof T.Mesh) || Array.isArray(child.material)) continue;
      child.geometry.applyMatrix4(child.matrixWorld);
      const bucket = sector.get(child.material) ?? [];
      bucket.push(child.geometry); sector.set(child.material, bucket);
    }
    const marker = new T.Group(); marker.name = h.id; marker.position.copy(group.position); root.add(marker);
    const pools = group.userData.windowPools as WindowPool[] | undefined;
    if (pools) {
      marker.rotation.copy(group.rotation); marker.scale.copy(group.scale);
      marker.userData.windowPools = pools;
    }
    anchors[`chimney:${h.id}`] = new T.Vector3(0, 7, 0).applyMatrix4(group.matrixWorld);
    anchors[`door:${h.id}`] = new T.Vector3(0, 0, 4.2).applyMatrix4(group.matrixWorld);
    colliders.push({ type: 'cylinder', x: h.x, z: h.z, r: 4.12 * h.size * (h.style === 'barn' ? 1.12 : 1),
      yMin: y - .45, yMax: y + 7 * h.size });
  }
  sectors.forEach((sector, i) => {
    let n = 0;
    for (const [material, pieces] of sector) {
      const geometry = mergeGeometries(pieces)!;
      for (const g of pieces) g.dispose();
      const batch = new T.Mesh(geometry, material);
      batch.name = `hamlet-${i}-batch-${n++}`;
      batch.castShadow = !(material instanceof T.MeshStandardMaterial && material.emissiveIntensity > 0 && material.emissive.getHex() !== 0);
      batch.receiveShadow = batch.castShadow;
      root.add(batch);
    }
  });
}
