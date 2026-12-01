import * as T from 'three';
import { INTERIOR_Y, PLAZA, POND } from '../config/layout';
import { FEATURES } from '../config/features';
import { groundHeight } from './village';

type Grounding = 'biped' | 'small' | 'body' | 'deer';
const batches = new WeakMap<T.Scene, { actors: Map<T.Object3D, Grounding> }>();

/** One transparent batch per scene, installed by the first rendered figure. */
export function registerFigureContact(scene: T.Scene, actor: T.Object3D, grounding: Grounding) {
  const existing = batches.get(scene);
  if (existing) { existing.actors.set(actor, grounding); return; }
  const actors = new Map([[actor, grounding]]);
  const capacity = FEATURES.dorfLook ? 80 : 40;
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
  const origin = new T.Vector3(), offset = new T.Vector3();
  const yaw = new T.Quaternion(), stageRotation = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
  let village: T.Object3D | undefined;
  batch.onBeforeRender = () => {
    village ??= scene.getObjectByName('village');
    let n = 0;
    for (const [o, profile] of actors) {
      let visible = true, p: T.Object3D | null = o;
      for (; p && p !== scene; p = p.parent) visible &&= p.visible;
      if (p !== scene) { actors.delete(o); continue; }
      if (!visible || n >= capacity) continue;
      o.getWorldPosition(point); o.getWorldQuaternion(yaw);
      let lift: number;
      if (point.y < -50) {
        if (Math.abs(point.y - INTERIOR_Y) > .66) continue;
        lift = Math.max(0, point.y - INTERIOR_Y);
        decal.position.set(point.x, INTERIOR_Y + (FEATURES.dorfLook ? .070 : .064), point.z);
        decal.quaternion.copy(yaw);
      } else {
        if (!village || !village.visible) continue;
        village.worldToLocal(local.copy(point));
        const pond = FEATURES.pond && Math.hypot(local.x - POND.x, local.z - POND.z) < POND.radius;
        const plaza = Math.hypot(local.x - PLAZA.x, local.z - PLAZA.z) < PLAZA.radius;
        const y = groundHeight(local.x, local.z);
        lift = Math.max(0, local.y - y);
        if (lift > .67) continue; // keine Bodendecals unter fliegenden Rentieren
        local.y = y + (pond ? .153 : plaza ? .062 : .025);
        decal.position.copy(village.localToWorld(local));
        village.getWorldQuaternion(stageRotation);
        decal.quaternion.setFromAxisAngle(up, angles.setFromQuaternion(yaw).y).premultiply(stageRotation);
      }
      const isDeer = profile === 'deer';
      if (!FEATURES.dorfLook) {
        decal.scale.set(isDeer ? .46 : .47, 1, isDeer ? 1.07 : .36);
        decal.updateMatrix(); batch.setMatrixAt(n, decal.matrix);
        alpha.setX(n++, isDeer ? .32 : .41);
        continue;
      }
      const strength = 1 - T.MathUtils.smoothstep(lift, .09, .66);
      if (strength < .01) continue;
      const feet = profile === 'biped' || profile === 'small';
      const small = profile === 'small' ? .79 : 1;
      origin.copy(decal.position);
      const count = feet ? 2 : 1;
      for (let i = 0; i < count && n < capacity; ++i) {
        if (feet) {
          offset.set((i ? .142 : -.142) * small, 0, .036).applyQuaternion(decal.quaternion);
          decal.position.copy(origin).add(offset);
        }
        decal.scale.set(feet ? .225 * small : .55, 1, feet ? .335 * small : isDeer ? 1.07 : .55);
        decal.updateMatrix(); batch.setMatrixAt(n, decal.matrix);
        alpha.setX(n++, strength * (feet ? .72 : isDeer ? .40 : .61));
      }
    }
    batch.count = n; alpha.needsUpdate = batch.instanceMatrix.needsUpdate = true;
  };
  // count=0 would suppress the first callback in renderers skipping empty batches.
  batch.count = 1;
  scene.add(batch);
}
