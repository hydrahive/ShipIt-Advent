import { CircleGeometry, DynamicDrawUsage, InstancedMesh, MeshBasicMaterial, Object3D, Vector3 } from 'three';
import type { Ctx } from '../core/types';

export function createFootprints(ctx: Ctx) {
  const capacity = 72;
  const geometry = new CircleGeometry(1, 10).rotateX(-Math.PI / 2);
  const material = new MeshBasicMaterial({ color: 0x879db0, transparent: true, opacity: .44, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1 });
  const mesh = new InstancedMesh(geometry, material, capacity);
  mesh.name = 'fx-footprints'; mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false; mesh.count = 0;
  ctx.villageRoot.add(mesh);
  const pose = new Object3D(), last = new Vector3();
  let tracked = false, cursor = 0, distance = 0;
  const off = ctx.events.on('state:change', ({ to }) => {
    tracked = false; distance = 0;
    if (to === 'desk') mesh.count = cursor = 0;
  });
  return {
    update() {
      if (!ctx.features.footprints || ctx.state.current !== 'village') return;
      const p = ctx.player.position;
      const dx = p.x - last.x, dz = p.z - last.z;
      const moved = Math.hypot(dx, dz);
      if (tracked && moved <= 1.1 && Math.abs(p.y - ctx.collision.groundHeight(p.x, p.z)) < .12) {
        distance += moved;
        if (moved > .001 && distance >= .65) {
          distance %= .65;
          const side = (cursor % 2 ? 1 : -1) * .17 / moved;
          const x = p.x + dz * side, z = p.z - dx * side;
          pose.position.set(x, ctx.collision.groundHeight(x, z) + .022, z);
          pose.rotation.y = Math.atan2(dx, dz); pose.scale.set(.115, 1, .235); pose.updateMatrix();
          mesh.setMatrixAt(cursor++ % capacity, pose.matrix);
          mesh.count = Math.min(cursor, capacity); mesh.instanceMatrix.needsUpdate = true;
        }
      } else distance = 0;
      last.copy(p); tracked = true;
    },
    dispose() { off(); mesh.removeFromParent(); mesh.dispose(); geometry.dispose(); material.dispose(); },
  };
}
