import { BufferAttribute, BufferGeometry, Points, ShaderMaterial } from 'three';
import type { Ctx } from '../core/types';

const counts = { low: 420, medium: 900, high: 1550 };
const duration = 7.4;

export function createSnow(ctx: Ctx) {
  const { events, state, features, input, camera, audio, renderer } = ctx;
  const geometry = new BufferGeometry();
  const seeds = new Float32Array(counts.high * 3);
  for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
  geometry.setAttribute('position', new BufferAttribute(seeds, 3));
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { age: { value: duration }, strength: { value: 1 }, pixels: { value: 1 } },
    vertexShader: `
      uniform float age, strength, pixels;
      varying float opacity;
      void main() {
        vec3 s = position;
        float phase = age / ${duration};
        float gust = (1.0 - exp(-age * 3.0)) * exp(-age * .48);
        float rise = min(1.0, gust * 1.65 * strength);
        float radius = 3.0 + 46.0 * sqrt(s.x);
        float angle = 6.283 * s.y + (1.0 - exp(-age * .49)) * (4.2 + 5.2 * (1.0 - s.x));
        float height = .09 + rise * (4.0 + 26.0 * s.z) * (1.0 - .68 * s.x);
        vec4 mv = modelViewMatrix * vec4(radius * cos(angle), height, radius * sin(angle), 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((.18 + .35 * s.z) * pixels / max(1.0, -mv.z), 1.0, 21.0);
        opacity = smoothstep(0.0, .35, age) * (1.0 - smoothstep(.44 + s.z * .16, 1.0, phase));
      }
    `,
    fragmentShader: `
      varying float opacity;
      void main() {
        float r = length(gl_PointCoord - .5);
        gl_FragColor = vec4(.93, .97, 1.0, opacity * (1.0 - smoothstep(.25, .5, r)));
        #include <colorspace_fragment>
      }
    `,
  });
  const points = new Points(geometry, material);
  points.name = 'fx-snow-swirl'; points.frustumCulled = false; points.visible = false;
  ctx.villageRoot.add(points);
  let age = duration, quake = 2;
  const off = [events.on('shake', ({ strength, source }) => {
    if (!features.shake) return;
    if (source !== 'quake' && state.current !== 'desk') return;
    if (source === 'quake' && state.current !== 'village' && state.current !== 'finale') return;
    age = 0;
    material.uniforms.strength.value = Math.max(.25, Math.min(1.5, strength));
    if (source === 'quake') { quake = 0; audio.sfx('glass'); audio.sfx('chime'); }
  }), events.on('state:change', ({ to }) => {
    if (to === 'desk') { age = duration; quake = 2; }
  })];
  return {
    update(dt: number) {
      const outside = state.current === 'village' || state.current === 'finale';
      if (outside && features.shake && features.quakeQ && input.pressed('quake')) {
        events.emit('shake', { source: 'quake', strength: 1 });
      }
      if (outside && quake < 2) {
        camera.rotateZ(Math.sin(quake * 23) * Math.exp(-quake * 4) * .075);
        quake += dt;
      }
      if (state.current !== 'pause') age = Math.min(duration, age + dt);
      points.visible = age < duration;
      geometry.setDrawRange(0, points.visible ? counts[ctx.quality.level] : 0);
      material.uniforms.age.value = age;
      material.uniforms.pixels.value = renderer.domElement.height * camera.projectionMatrix.elements[5] * .5;
    },
    dispose() { off.forEach(fn => fn()); points.removeFromParent(); geometry.dispose(); material.dispose(); },
  };
}
