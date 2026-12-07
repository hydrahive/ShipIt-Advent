import * as THREE from 'three';
import type { Ctx } from '../core/types';

// Weiche, additive Lichtfächer und Funken, ohne zusätzliche Szenenlichter oder Schatten.
function mask(ray: boolean) {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size * 2 - 1;
      const v = (y + 0.5) / size;
      const a = ray
        ? Math.max(0, 1 - Math.abs(u) / (0.18 + 0.82 * v)) ** 2 * Math.sin(Math.PI * v) ** 0.65 * (1 - 0.65 * v)
        : Math.max(0, 1 - Math.hypot(u, 2 * v - 1)) ** 2;
      data.set([255, 255, 255, Math.round(255 * a)], (y * size + x) * 4);
    }
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function createUnpackLight(ctx: Ctx) {
  const group = new THREE.Group();
  group.visible = false;
  ctx.scene.add(group);
  const ray = mask(true), dot = mask(false);
  const sprite = (map: THREE.Texture, color: number, gain: number) => {
    const material = new THREE.SpriteMaterial({ map, color, blending: THREE.AdditiveBlending, depthWrite: false });
    material.color.multiplyScalar(gain);
    const s = new THREE.Sprite(material);
    group.add(s);
    return s;
  };
  const rays = [sprite(ray, 0xffae43, 2.8), sprite(ray, 0xffd685, 2.5), sprite(ray, 0xffb05c, 2.6)];
  const sparks = Array.from({ length: 10 }, (_, i) => sprite(dot, i % 2 ? 0xffb449 : 0xffe6aa, 3.5));
  return function update(origin: THREE.Vector3, width: number, amount: number, time: number) {
    group.visible = amount > 0.001;
    if (!group.visible) return;
    group.position.copy(origin);
    group.scale.setScalar(width / 0.36);
    for (const [i, s] of rays.entries()) {
      const side = i - 1;
      s.visible = i === 1 || ctx.quality.level !== 'low';
      s.position.set(side * 0.07, 0.12 + 0.11 * amount, 0.015 - Math.abs(side) * 0.02);
      s.scale.set(0.20 + 0.18 * amount, 0.24 + 0.25 * amount, 1);
      s.material.rotation = -side * 0.28;
      s.material.opacity = amount * (side === 0 ? 0.85 : 0.55);
    }
    for (const [i, s] of sparks.entries()) {
      s.visible = ctx.quality.level !== 'low' || i < 4;
      const p = (i * 0.137 + time * (0.56 + i * 0.032)) % 1;
      const angle = i * 2.4 + p * 0.8;
      const radius = 0.04 + p * 0.20;
      s.position.set(Math.cos(angle) * radius, 0.025 + p * 0.5, Math.sin(angle) * radius);
      s.scale.setScalar(0.023 + (i % 3) * 0.008);
      s.material.opacity = amount * Math.sin(Math.PI * p) ** 1.5;
    }
  };
}
