import * as T from 'three';
import { INTERIOR_Y, PLAZA, POND } from '../config/layout';
import { FEATURES } from '../config/features';
import { groundHeight } from './village';

const capacity = 40;
const batches = new WeakMap<T.Scene, { actors: Map<T.Object3D, boolean> }>();

/** One transparent batch per scene, installed by the first rendered figure. */
export function registerFigureContact(scene: T.Scene, actor: T.Object3D, deer: boolean) {
  const existing = batches.get(scene);
  if (existing) { existing.actors.set(actor, deer); return; }
  const actors = new Map([[actor, deer]]);
  batches.set(scene, { actors });
  const geometry = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const alpha = new T.InstancedBufferAttribute(new Float32Array(capacity), 1).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('contactAlpha', alpha);
  const material = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `attribute float contactAlpha;
      varying vec2 vDisk; varying float vAlpha;
      void main(){vDisk = 2.0 * uv - 1.0; vAlpha = contactAlpha;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0);}`,
    fragmentShader: `varying vec2 vDisk; varying float vAlpha;
      void main(){float radius = length(vDisk);
        if (radius >= 1.0 || vAlpha <= 0.002) discard;
        gl_FragColor = vec4(0.018, 0.024, 0.037, vAlpha * (1.0 - smoothstep(0.13, 1.0, radius)));
        #include <colorspace_fragment>
      }`,
  });
  const batch = new T.InstancedMesh(geometry, material, capacity);
  batch.name = 'figure-contact-shadows'; batch.frustumCulled = false; batch.count = 0;
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const decal = new T.Object3D(), point = new T.Vector3(), local = new T.Vector3();
  const angles = new T.Euler(0, 0, 0, 'YXZ');
  const yaw = new T.Quaternion(), stageRotation = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
  let village: T.Object3D | undefined;
  batch.onBeforeRender = () => {
    village ??= scene.getObjectByName('village');
    let n = 0;
    for (const [o, isDeer] of actors) {
      let visible = true, p: T.Object3D | null = o;
      for (; p && p !== scene; p = p.parent) visible &&= p.visible;
      if (p !== scene) { actors.delete(o); continue; }
      if (!visible || n >= capacity) continue;
      o.getWorldPosition(point); o.getWorldQuaternion(yaw);
      if (point.y < -50) {
        if (Math.abs(point.y - INTERIOR_Y) > .66) continue;
        decal.position.set(point.x, INTERIOR_Y + .064, point.z);
        decal.quaternion.copy(yaw);
      } else {
        if (!village || !village.visible) continue;
        village.worldToLocal(local.copy(point));
        const pond = FEATURES.pond && Math.hypot(local.x - POND.x, local.z - POND.z) < POND.radius;
        const plaza = Math.hypot(local.x - PLAZA.x, local.z - PLAZA.z) < PLAZA.radius;
        const y = groundHeight(local.x, local.z);
        if (local.y - y > .67) continue; // keine Bodendecals unter fliegenden Rentieren
        local.y = y + (pond ? .153 : plaza ? .062 : .025);
        decal.position.copy(village.localToWorld(local));
        village.getWorldQuaternion(stageRotation);
        decal.quaternion.setFromAxisAngle(up, angles.setFromQuaternion(yaw).y).premultiply(stageRotation);
      }
      decal.scale.set(isDeer ? .46 : .47, 1, isDeer ? 1.07 : .36);
      decal.updateMatrix(); batch.setMatrixAt(n, decal.matrix);
      alpha.setX(n++, isDeer ? .32 : .41);
    }
    batch.count = n; alpha.needsUpdate = batch.instanceMatrix.needsUpdate = true;
  };
  // count=0 would suppress the first callback in renderers skipping empty batches.
  batch.count = 1;
  scene.add(batch);
}
