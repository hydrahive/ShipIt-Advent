import { MathUtils, PointLight, Vector2, Vector3 } from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import type { Ctx } from '../core/types';

// Lineare HDR-Korrektur; der OutputPass bleibt für Tonemapping und sRGB zuständig.
export function createFinish(ctx: Ctx) {
  const pass = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null }, amount: { value: .22 }, strength: { value: .5 },
      grainStrength: { value: 0 }, pixelRatio: { value: 1 }, bars: { value: 0 },
      film: { value: 0 }, gain: { value: .04 }, lift: { value: .00085 },
      focus: { value: 0 }, cross: { value: 0 }, globeCenter: { value: new Vector2(.5, .5) }, globeRadius: { value: 1 },
      texel: { value: new Vector2(1, 1) }, warmth: { value: 1 }, frame: { value: 0 },
    },
    vertexShader: `varying vec2 uvScreen;
      void main() { uvScreen = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D tDiffuse;
      uniform float amount, strength, warmth, frame;
      uniform float focus, cross, globeRadius, film, gain, lift, grainStrength, pixelRatio, bars;
      uniform vec2 texel, globeCenter;
      varying vec2 uvScreen;
      float hash(vec2 p) {
        vec3 q = fract(vec3(p.xyx) * .1031);
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z);
      }
      void main() {
        vec2 v = uvScreen * 2.0 - 1.0;
        vec2 offset = normalize(v + vec2(1e-6)) * texel * min(1.0, dot(v,v)) * (.42 * strength);
        vec2 uv = uvScreen;
        vec2 aspect = vec2(texel.y / texel.x, 1.0);
        vec2 delta = uvScreen - globeCenter;
        float radius = 0.0;
        if (focus > 0.0 || cross > 0.0) radius = length(delta * aspect);
        float fringe = 0.0;
        if (cross > 0.0) {
          float ring = 1.0 - smoothstep(.015, .27, abs(radius - globeRadius));
          uv += delta * cross * (.065 * ring - .017 * min(1.0, radius));
          float rim = 1.0 - smoothstep(.016, .075, abs(radius - globeRadius));
          fringe = .00135 * cross * rim * smoothstep(.48, .64, radius);
        }
        vec4 c = texture2D(tDiffuse, uv);
        if (fringe > 0.0) {
          float white = smoothstep(.55, 1.05, min(c.r, min(c.g, c.b)));
          offset += delta / max(.05, radius) * fringe * (1.0 - white);
        }
        c.r = texture2D(tDiffuse, uv + offset).r;
        c.b = texture2D(tDiffuse, uv - offset).b;
        float blur = 0.0;
        if (focus > 0.0 && radius > globeRadius * .90) {
          blur = focus * smoothstep(.90, 1.16, radius / globeRadius);
          vec2 b = texel * (11.0 * focus);
          vec3 soft = texture2D(tDiffuse, uv + b * vec2(.93,.31)).rgb
            + texture2D(tDiffuse, uv + b * vec2(-.81,-.43)).rgb
            + texture2D(tDiffuse, uv + b * vec2(.37,-.91)).rgb
            + texture2D(tDiffuse, uv + b * vec2(-.22,.96)).rgb
            + texture2D(tDiffuse, uv + b * vec2(-.73,.54)).rgb
            + texture2D(tDiffuse, uv + b * vec2(.64,-.57)).rgb
            + texture2D(tDiffuse, uv + b * vec2(-.12,-.36)).rgb
            + texture2D(tDiffuse, uv + b * vec2(.41,.44)).rgb;
          c.rgb = mix(c.rgb, soft * .125, blur);
        }

        float luma = dot(c.rgb, vec3(.2126, .7152, .0722));
        float x = clamp(luma, 0.0, 1.0);
        // S-Kurve nach Luminanz, damit HDR-Highlights und Farbverhältnisse erhalten bleiben.
        float contrast = (1.0 - x) * (2.0 * x - 1.0) * (.22 * strength);
        vec3 cool = vec3(-.085, -.009, .083) * (1.0 - smoothstep(.10,.63,x));
        vec3 warm = vec3(.052, .010, -.068) * smoothstep(.33,.9,x);
        c.rgb *= (1.0 + contrast) * (1.0 + strength * (cool * mix(1.15,.66,warmth) + warm * mix(.40,1.25,warmth)));

        if (film > 0.0) {
          c.rgb += lift * mix(vec3(.48,.76,1.15), vec3(.90,.73,.60), warmth) * (1.0 - smoothstep(.0,.30,x));
          c.rgb *= 1.0 + gain * smoothstep(.23,1.0,x) * mix(vec3(.81,1.0,1.05), vec3(1.16,.98,.69), warmth);
        }

        // Multiplikatives Korn hebt den Schwarzwert auch bei animierter Phase nicht an.
        float grain = hash(floor(gl_FragCoord.xy) + vec2(frame * 19.0, frame * 37.0)) - .5;
        c.rgb *= (1.0 + grain * strength * mix(.048,.014,smoothstep(.04,.65,x)));
        // Nullzentriertes Dither nach den Blur-Taps: löst Farbstufen im Himmel auf.
        if (blur > 0.0) c.rgb += grain * (.0034 * blur) * sqrt(clamp(c.rgb, 0.0, 1.0));
        if (grainStrength > 0.0) {
          float cssGrain = hash(floor(gl_FragCoord.xy / (1.65 * pixelRatio)) + vec2(frame * 19.0, frame * 37.0)) - .5;
          float mid = smoothstep(.015,.26,x) * (1.0 - smoothstep(.45,1.0,x));
          c.rgb = max(vec3(0.0), c.rgb + cssGrain * grainStrength * mid);
        }
        c.rgb *= 1.0 - amount * smoothstep(.19,1.65,dot(v,v));
        if (bars > 0.0) c.rgb *= smoothstep(bars - texel.y, bars + texel.y, min(uvScreen.y, 1.0 - uvScreen.y));
        gl_FragColor = vec4(c.rgb, c.a);
      }`,
  });
  const center = new Vector3().copy(ctx.layout.GLOBE_CENTER);
  const projected = new Vector3();
  let time = 0, flightStart: number | undefined;
  const off = ctx.events.on('state:change', () => { flightStart = undefined; });
  let fire: PointLight | undefined;
  return {
    pass,
    dispose() { off(); pass.dispose(); },
    update(dt: number, t: number) {
      const state = ctx.state.current === 'pause' ? ctx.state.previous : ctx.state.current;
      const radius = ctx.layout.GLOBE_RADIUS;
      const flying = ctx.state.current === 'flyin' || ctx.state.current === 'flyout';
      const radial = ctx.camera.position.distanceTo(center) / radius;
      const u = pass.uniforms;
      u.focus.value = 0; u.cross.value = 0;
      if (flying && ctx.features.transition) {
        u.focus.value = .90 * MathUtils.smoothstep(radial, 1.16, 1.55) * (1 - MathUtils.smoothstep(radial, 3.4, 5.2));
        u.cross.value = 1 - MathUtils.smoothstep(Math.abs(radial - 1), .003, .13);
        if (u.focus.value > 0 || u.cross.value > 0) {
          ctx.camera.updateMatrixWorld();
          projected.copy(center).applyMatrix4(ctx.camera.matrixWorldInverse);
          const depth = -projected.z;
          if (depth <= 0) u.focus.value = u.cross.value = 0;
          else {
            projected.applyMatrix4(ctx.camera.projectionMatrix);
            u.globeCenter.value.set(.5 + .5 * projected.x, .5 + .5 * projected.y).clampScalar(-.5, 1.5);
            const focal = .5 * ctx.camera.projectionMatrix.elements[5];
            // Auf Abstand projizierte Silhouette. Beim Durchtritt ist die geometrische Silhouette
            // außerhalb des Bilds; stattdessen läuft die Brechungswelle nach außen.
            u.globeRadius.value = u.cross.value > 0 && radial <= 1.13 && u.focus.value === 0
              ? MathUtils.lerp(.26, .76, 1 - MathUtils.smoothstep(radial, .90, 1.10))
              : MathUtils.clamp(focal * radius / Math.sqrt(Math.max(1, depth * depth - radius * radius)), .02, 2);
          }
        }
      }
      if (ctx.features.filmlook && ctx.features.cabin && !fire) {
        const candidate = ctx.deskRoot.getObjectByName('cabin-fire-light');
        if (candidate instanceof PointLight) fire = candidate;
      }
      u.film.value = Number(ctx.features.filmlook);
      u.grainStrength.value = ctx.features.filmlook ? (ctx.quality.level === 'high' ? .027 : .021) : 0;
      u.pixelRatio.value = ctx.renderer.getPixelRatio();
      if (flying) flightStart ??= t;
      const flightAge = t - (flightStart ?? t);
      const duration = ctx.features.transition ? 4.5 : 3.5;
      const eased = MathUtils.smoothstep(flightAge, 0, .4) * (1 - MathUtils.smoothstep(flightAge, duration - .48, duration - .04));
      u.bars.value = flying && ctx.features.filmlook ? Math.max(0, .5 * (1 - ctx.camera.aspect / 2.39)) * eased : 0;
      const deskWarmth = ctx.features.filmlook && fire
        ? .22 + .78 * MathUtils.clamp(fire.intensity / (2.15 * ctx.layout.DESK_SCALE ** 2), 0, 1)
        : 1;
      const warm = state === 'desk' || state === 'boot' ? deskWarmth
        : state === 'flyin' || state === 'flyout'
          ? deskWarmth * MathUtils.clamp((radial - .8) / 1.7, 0, 1)
          : state === 'interior' ? .74 : 0;
      pass.uniforms.warmth.value = MathUtils.damp(pass.uniforms.warmth.value, warm, 8, dt);
      if (ctx.state.current !== 'pause') time += dt;
      pass.uniforms.frame.value = Math.floor(time * 24) % 512;
    },
  };
}
