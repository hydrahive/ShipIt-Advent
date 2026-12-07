import * as THREE from 'three';
import type { CandleHandle, Ctx } from '../core/types';
import { treeRandom } from './tree-fir';

const DURATION = 8;
const WAVE_STEP = .085;

// Eigener, rein visueller Pass: keine Trefferflächen, keine zusätzlichen Lichter.
export function addTreeFinale(ctx: Ctx, root: THREE.Group, height: number, candles: readonly CandleHandle[]) {
  const rnd = treeRandom(0xf17a1e);
  const count = 156;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const angle = rnd() * Math.PI * 2;
    const radius = .32 + .75 * Math.sqrt(rnd());
    positions.set([Math.cos(angle) * radius, rnd(), .38 + Math.sin(angle) * radius * .62], i * 3);
    seeds.set([rnd(), rnd(), rnd()], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));
  const uniforms = { uAge: { value: 0 }, uFade: { value: 0 }, uRatio: { value: 1 }, uHeight: { value: height }, uMobile: { value: 0 } };
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms,
    vertexShader: /* glsl */`
      attribute vec3 aSeed;
      uniform float uAge, uFade, uRatio, uHeight, uMobile;
      varying float vLight, vTint;
      void main() {
        float phase = aSeed.x * 6.2831853;
        float fall = fract(position.y - uAge * mix(.12, .23, aSeed.y));
        vec3 p = vec3(position.x + .14 * sin(uAge * 1.65 + phase),
                      .08 + fall * (uHeight + .28),
                      position.z + .08 * cos(uAge * 1.25 + phase));
        // Im Hochformat liegt ein Teil der Flocken vor den Ästen, der Rest umspielt die Krone.
        p.x = mix(p.x, p.x * 1.22 + .26, uMobile);
        p.z += uMobile * mix(.2, 1.25, aSeed.x);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = mix(mix(4.0, 10.0, aSeed.z), mix(9.0, 18.0, aSeed.z), uMobile) * uRatio * clamp(3.2 / -mv.z, .55, 1.35);
        float twinkle = .5 + .5 * sin(uAge * mix(3.0, 8.0, aSeed.y) + phase);
        vLight = uFade * mix(.22 + .78 * twinkle * twinkle, .60 + .54 * twinkle * twinkle, uMobile)
          * smoothstep(.0, .13, fall) * (1.0 - smoothstep(.87, 1.0, fall));
        vTint = aSeed.z;
      }
    `,
    fragmentShader: /* glsl */`
      uniform float uMobile;
      varying float vLight, vTint;
      void main() {
        vec2 p = abs(gl_PointCoord * 2.0 - 1.0);
        float r = length(p);
        float core = 1.0 - smoothstep(.07, mix(.44, .53, uMobile), r);
        float halo = (1.0 - smoothstep(.13, 1.0, r)) * .38;
        float rays = exp(-mix(24.0, 16.0, uMobile) * min(p.x, p.y)) * (1.0 - smoothstep(.12, .9, r)) * .44;
        vec3 gold = mix(vec3(2.8, 1.08, .20), vec3(3.0, 2.35, 1.04), vTint * mix(1.0, .54, uMobile));
        gl_FragColor = vec4(gold, vLight * (core + (1.0 - core) * (halo + rays)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const snow = new THREE.Points(geometry, material);
  snow.name = 'tree-finale-snow';
  snow.frustumCulled = false; // Positionen entstehen erst im Shader.
  snow.visible = false;
  snow.raycast = () => {};
  root.add(snow);

  const ascending = [...candles].sort((a, b) => a.object.position.y - b.object.position.y);
  let started = -Infinity, next = 0;
  ctx.events.on('finale:start', () => {
    started = performance.now();
    next = 0;
    for (const candle of ascending) candle.setLit(true);
  });
  return function update() {
    const age = (performance.now() - started) * .001;
    const active = age < DURATION;
    const mobile = ctx.quality.level === 'low' || ctx.camera.aspect < .8;
    if (active) {
      while (next < ascending.length && age >= next * WAVE_STEP) ascending[next++].flash?.(680);
      uniforms.uAge.value = age;
      uniforms.uMobile.value = Number(mobile);
      uniforms.uFade.value = THREE.MathUtils.smoothstep(age, .05, 1.15) * (1 - THREE.MathUtils.smoothstep(age, 6.25, DURATION));
      uniforms.uRatio.value = Math.min(ctx.renderer.getPixelRatio(), ctx.quality.level === 'high' ? 1.5 : 1);
      geometry.setDrawRange(0, ctx.quality.level === 'low' ? 100 : count);
    } else {
      uniforms.uFade.value = 0;
    }
    snow.visible = active;
    return {
      sparkle: uniforms.uFade.value,
      star: started === -Infinity ? 0 : .72 + (mobile ? 9.2 : 5.2) * THREE.MathUtils.smoothstep(age, .48, 1.55)
        * (1 - THREE.MathUtils.smoothstep(age, 5.6, DURATION)),
      age: active ? age : 0,
    };
  };
}
