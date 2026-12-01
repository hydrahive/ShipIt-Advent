// Einstiegspunkt. M0-Platzhalter: wird im Graybox-Durchstich (M1) durch src/core/app.ts ersetzt.
import * as THREE from 'three';
import { applyFeatureOverrides } from './config/features';
import { GLOBE_RADIUS, DESK_CAMERA } from './config/layout';

applyFeatureOverrides();

const app = document.getElementById('app')!;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1424);
const camera = new THREE.PerspectiveCamera(DESK_CAMERA.fov, innerWidth / innerHeight, 1, 5000);
camera.position.set(DESK_CAMERA.position.x, DESK_CAMERA.position.y, DESK_CAMERA.position.z);
camera.lookAt(0, 0, 0);

const globe = new THREE.Mesh(
  new THREE.SphereGeometry(GLOBE_RADIUS, 48, 32),
  new THREE.MeshStandardMaterial({ color: 0x9fc4ff, transparent: true, opacity: 0.25 }),
);
scene.add(globe, new THREE.HemisphereLight(0xffffff, 0x223344, 2));

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
renderer.setAnimationLoop((t) => {
  globe.rotation.y = t / 4000;
  renderer.render(scene, camera);
});
