import * as THREE from 'three';
import type { CameraPose, CameraRig } from './types';

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

/** Fester Standpunkt mit leichtem Parallax (Maus/Kippen, S1); Fahrten für den Päckchen-Übergang (P1). */
export function createRig(camera: THREE.PerspectiveCamera, home: CameraPose, onFrame: (fn: (dt: number) => void) => void): CameraRig {
  const pos = home.position.clone(), tgt = home.target.clone();
  const parallax = new THREE.Vector2(), smooth = new THREE.Vector2();
  let weight = 1;                       // 1 = Parallax aktiv
  let tween: { from: CameraPose; to: CameraPose; t: number; ms: number; done: () => void; w0: number; w1: number } | null = null;
  const fov0 = camera.fov;
  addEventListener('pointermove', e => parallax.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1));
  addEventListener('deviceorientation', e => {
    if (e.gamma == null || e.beta == null) return;
    parallax.set(THREE.MathUtils.clamp(e.gamma / 25, -1, 1), THREE.MathUtils.clamp((e.beta - 45) / 25, -1, 1));
  });
  onFrame(dt => {
    if (tween) {
      tween.t = Math.min(1, tween.t + (dt * 1000) / tween.ms);
      const k = ease(tween.t);
      pos.lerpVectors(tween.from.position, tween.to.position, k);
      tgt.lerpVectors(tween.from.target, tween.to.target, k);
      camera.fov = THREE.MathUtils.lerp(tween.from.fov ?? fov0, tween.to.fov ?? fov0, k);
      camera.updateProjectionMatrix();
      weight = THREE.MathUtils.lerp(tween.w0, tween.w1, k);
      if (tween.t >= 1) { const d = tween.done; tween = null; d(); }
    }
    smooth.lerp(parallax, 1 - Math.exp(-dt * 3));
    camera.position.copy(pos).add(new THREE.Vector3(smooth.x * 0.18, -smooth.y * 0.08, 0).multiplyScalar(weight));
    camera.lookAt(tgt);
  });
  function go(to: CameraPose, ms: number, w1: number) {
    return new Promise<void>(done => {
      tween?.done();
      tween = { from: { position: pos.clone(), target: tgt.clone(), fov: camera.fov }, to, t: 0, ms: Math.max(1, ms), done, w0: weight, w1 };
    });
  }
  function setHome(pose: CameraPose) {
    home.position.copy(pose.position); home.target.copy(pose.target); home.fov = pose.fov;
    if (!tween && weight === 1) {
      pos.copy(home.position); tgt.copy(home.target);
      camera.fov = home.fov ?? fov0; camera.updateProjectionMatrix();
    }
  }
  return { home, setHome, focus: (pose, ms) => go(pose, ms, 0), release: ms => go(home, ms, 1) };
}
