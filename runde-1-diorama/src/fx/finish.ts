import { MathUtils, Vector2, Vector3 } from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import type { Ctx } from '../core/types';

// Lineare HDR-Korrektur; der OutputPass bleibt für Tonemapping und sRGB zuständig.
export function createFinish(ctx: Ctx) {
  const pass = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null }, amount: { value: .22 }, strength: { value: .5 },
      texel: { value: new Vector2(1, 1) }, warmth: { value: 1 }, frame: { value: 0 },
    },
    vertexShader: `varying vec2 uvScreen;
      void main() { uvScreen = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D tDiffuse;
      uniform float amount, strength, warmth, frame;
      uniform vec2 texel;
      varying vec2 uvScreen;
      float hash(vec2 p) {
        vec3 q = fract(vec3(p.xyx) * .1031);
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z);
      }
      void main() {
        vec2 v = uvScreen * 2.0 - 1.0;
        vec2 offset = normalize(v + vec2(1e-6)) * texel * min(1.0, dot(v,v)) * (.42 * strength);
        vec4 c = texture2D(tDiffuse, uvScreen);
        c.r = texture2D(tDiffuse, uvScreen + offset).r;
        c.b = texture2D(tDiffuse, uvScreen - offset).b;

        float luma = dot(c.rgb, vec3(.2126, .7152, .0722));
        float x = clamp(luma, 0.0, 1.0);
        // S-Kurve nach Luminanz, damit HDR-Highlights und Farbverhältnisse erhalten bleiben.
        float contrast = (1.0 - x) * (2.0 * x - 1.0) * (.22 * strength);
        vec3 cool = vec3(-.085, -.009, .083) * (1.0 - smoothstep(.10,.63,x));
        vec3 warm = vec3(.052, .010, -.068) * smoothstep(.33,.9,x);
        c.rgb *= (1.0 + contrast) * (1.0 + strength * (cool * mix(1.15,.66,warmth) + warm * mix(.40,1.25,warmth)));

        // Multiplikatives Korn hebt den Schwarzwert auch bei animierter Phase nicht an.
        float grain = hash(floor(gl_FragCoord.xy) + vec2(frame * 19.0, frame * 37.0)) - .5;
        c.rgb *= (1.0 + grain * strength * mix(.048,.014,smoothstep(.04,.65,x)));
        gl_FragColor = vec4(c.rgb * (1.0 - amount * smoothstep(.19,1.65,dot(v,v))), c.a);
      }`,
  });
  const center = new Vector3().copy(ctx.layout.GLOBE_CENTER);
  let time = 0;
  return {
    pass,
    update(dt: number) {
      const state = ctx.state.current === 'pause' ? ctx.state.previous : ctx.state.current;
      const radius = ctx.layout.GLOBE_RADIUS;
      const warm = state === 'desk' || state === 'boot' ? 1
        : state === 'flyin' || state === 'flyout'
          ? MathUtils.clamp((ctx.camera.position.distanceTo(center) / radius - .8) / 1.7, 0, 1)
          : state === 'interior' ? .74 : 0;
      pass.uniforms.warmth.value = MathUtils.damp(pass.uniforms.warmth.value, warm, 8, dt);
      if (ctx.state.current !== 'pause') time += dt;
      pass.uniforms.frame.value = Math.floor(time * 24) % 512;
    },
  };
}
