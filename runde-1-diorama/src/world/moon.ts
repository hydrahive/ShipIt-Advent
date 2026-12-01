import * as T from 'three';

// One direction for the shadow camera and the apparent moon in the sky.
export const moonDirection = new T.Vector3(-43, 29, -25).normalize();
const right = new T.Vector3(0, 1, 0).cross(moonDirection).normalize();
const up = moonDirection.clone().cross(right);
export const moonShadowResolution = 2048;

export function villageMoon() {
  const moon = new T.DirectionalLight(0xc8dbff, 2.45);
  moon.name = 'village-moon';
  moon.castShadow = true;
  moon.shadow.mapSize.setScalar(moonShadowResolution);
  Object.assign(moon.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: .5, far: 145 });
  moon.shadow.camera.updateProjectionMatrix();
  moon.shadow.bias = -.00012;
  moon.shadow.normalBias = .047;
  moon.shadow.radius = 1.65;
  followMoon(moon, moon.target.position);
  return moon;
}

/** Move the orthographic box, not the direction. Snap both light-space axes. */
export function followMoon(moon: T.DirectionalLight, focus: T.Vector3) {
  const texel = (moon.shadow.camera.right - moon.shadow.camera.left) / moon.shadow.mapSize.x;
  const snap = (x: number) => Math.round(x / texel) * texel;
  const x = snap(focus.dot(right)), y = snap(focus.dot(up));
  moon.target.position.copy(right).multiplyScalar(x).addScaledVector(up, y);
  moon.position.copy(moon.target.position).addScaledVector(moonDirection, 69);
}
