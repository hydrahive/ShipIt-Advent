import { AdditiveBlending, BufferAttribute, BufferGeometry, DynamicDrawUsage, Points, ShaderMaterial, Vector3 } from 'three';
import type { Object3D } from 'three';
import type { Ctx } from '../core/types';

export function createMoteBatch(ctx: Ctx, parent: Object3D, name: string, capacity: number, additive = false) {
  const geometry = new BufferGeometry();
  const positions = new Float32Array(capacity * 3), styles = new Float32Array(capacity * 4);
  const position = new BufferAttribute(positions, 3).setUsage(DynamicDrawUsage);
  const style = new BufferAttribute(styles, 4).setUsage(DynamicDrawUsage);
  geometry.setAttribute('position', position); geometry.setAttribute('style', style);
  const material = new ShaderMaterial({
    ...(additive ? { blending: AdditiveBlending } : {}), transparent: true, depthWrite: false,
    uniforms: { pixels: { value: 1 } },
    vertexShader: `uniform float pixels; attribute vec4 style; varying vec3 look;
      void main() {
        look = style.yzw;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(style.x * pixels / max(.06, -mv.z), 1.0, 100.0);
      }`,
    fragmentShader: `varying vec3 look;
      void main() {
        vec2 p = gl_PointCoord * 2.0 - 1.0;
        float shape = 1.0 - smoothstep(.08, 1.0, length(p));
        vec3 color = vec3(.91,.95,1.0);
        if (look.y > .5 && look.y < 1.5) {
          color = vec3(2.4,.85,.055);
          float tail = (1.0 - smoothstep(.035,.18,abs(p.x))) * (1.0 - smoothstep(.30,1.0,abs(p.y)));
          float arms = (1.0 - smoothstep(.035,.13,abs(p.y))) * (1.0 - smoothstep(.25,.68,abs(p.x)));
          shape = max(shape * .64, max(tail, arms));
        } else if (look.y > 1.5 && look.y < 2.5) {
          color = vec3(1.0,.13,.31);
          p.y += .30 * sqrt(abs(p.x));
          shape = 1.0 - smoothstep(.61,.71,length(p));
        } else if (look.y > 2.5 && look.y < 3.5) {
          color = vec3(1.0,.70,.30);
        } else if (look.y > 5.5) {
          color = vec3(.52,.59,.65);
          shape *= shape;
        } else if (look.y > 4.5) {
          color = vec3(1.5,.87,.40);
          shape *= shape;
        } else if (look.y > 3.5) {
          color = mix(vec3(2.0,.32,.54), vec3(.21,1.7,1.4), step(.33,look.z));
          color = mix(color, vec3(2.0,1.0,.19), step(.66,look.z));
          shape *= shape;
        }
        gl_FragColor = vec4(color, look.x * shape);
        #include <colorspace_fragment>
      }`,
  });
  const points = new Points(geometry, material);
  points.name = name; points.frustumCulled = false; points.visible = false; parent.add(points);
  const pool = Array.from({ length: capacity }, () => ({ p: new Vector3(), v: new Vector3(), life: 0,
    ttl: 1, size: 0, opacity: 0, kind: 0, gravity: 0, tint: 0 }));
  let cursor = 0;
  return {
    spawn(p: Vector3, x: number, y: number, z: number, ttl: number, size: number, opacity: number, kind: number, gravity = 0, tint = 0) {
      const m = pool[cursor++ % capacity];
      m.p.copy(p); m.v.set(x, y, z); Object.assign(m, { ttl, life: ttl, size, opacity, kind, gravity, tint });
    },
    update(dt: number) {
      let n = 0;
      for (const m of pool) {
        if ((m.life -= dt) <= 0) continue;
        m.v.y -= m.gravity * dt; m.p.addScaledVector(m.v, dt);
        m.p.toArray(positions, n * 3);
        const fade = m.life / m.ttl;
        styles.set([m.size * (m.kind === 0 || m.kind === 3 || m.kind === 6 ? 1 + .85 * (1 - fade) : 1),
          m.opacity * Math.min(fade * 2.1, 1, (1 - fade) * 12), m.kind, m.tint], n++ * 4);
      }
      points.visible = n > 0; geometry.setDrawRange(0, n);
      position.needsUpdate = style.needsUpdate = n > 0;
      material.uniforms.pixels.value = ctx.renderer.domElement.height * ctx.camera.projectionMatrix.elements[5] * .5;
    },
    clear() { pool.forEach(m => { m.life = 0; }); points.visible = false; geometry.setDrawRange(0, 0); },
    dispose() { points.removeFromParent(); geometry.dispose(); material.dispose(); },
  };
}
