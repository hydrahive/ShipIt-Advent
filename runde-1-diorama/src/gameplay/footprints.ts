import { CircleGeometry, DynamicDrawUsage, InstancedMesh, MeshBasicMaterial, Object3D, Vector3 } from 'three';
import type { Ctx } from '../core/types';

const MAX_PRINTS = 80;

export function createFootprints(ctx: Ctx) {
  if (!ctx.features.footprints) return { stamp(_feet: Vector3, _yaw: number) {} };
  const geo = new CircleGeometry(1, 10).scale(.095, .18, 1).rotateX(-Math.PI / 2);
  const mat = new MeshBasicMaterial({ color: 0x7d93ad, transparent: true, opacity: .43, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1 });
  const prints = new InstancedMesh(geo, mat, MAX_PRINTS);
  prints.name = 'footprints'; prints.frustumCulled = false; prints.count = 0;
  prints.instanceMatrix.setUsage(DynamicDrawUsage); ctx.villageRoot.add(prints);
  const dummy = new Object3D(), normal = new Vector3(), up = new Vector3(0, 1, 0);
  const ground = ctx.collision.groundHeight;
  let slot = 0;
  ctx.events.on('state:change', ({ to }) => { if (to === 'desk') prints.count = slot = 0; });
  return { stamp(feet: Vector3, yaw: number) {
    const lateralX = Math.cos(yaw), lateralZ = -Math.sin(yaw);
    for (const side of [-1, 1]) {
      const x = feet.x + side * (.14 * lateralX + .16 * lateralZ);
      const z = feet.z + side * (.14 * lateralZ - .16 * lateralX);
      const y = ground(x, z);
      normal.set(ground(x - .1, z) - ground(x + .1, z), .2, ground(x, z - .1) - ground(x, z + .1)).normalize();
      dummy.position.set(x, y + .022, z);
      dummy.quaternion.setFromUnitVectors(up, normal); dummy.rotateY(yaw + side * .11);
      dummy.updateMatrix(); prints.setMatrixAt(slot, dummy.matrix);
      slot = (slot + 1) % MAX_PRINTS;
      prints.count = Math.min(prints.count + 1, MAX_PRINTS);
    }
    prints.instanceMatrix.needsUpdate = true;
  } };
}
