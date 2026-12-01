import * as T from 'three';

type Profile = 'human' | 'santa' | 'deer' | 'snow';
const shader = /* glsl */`
uniform vec4 figureMotion;
uniform vec4 figureGesture;
uniform vec4 figureSize;
vec2 figRotate(vec2 p, float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, s, -s, c) * p;
}
vec3 figBend(vec3 p) {
  float t = figureMotion.x, effort = figureMotion.y, rate = figureMotion.z, phase = figureMotion.w;
  float h = figureSize.x, y = p.y / h, x = p.x / h;
  float w = sin(t * rate + phase), side = p.x >= 0.0 ? 1.0 : -1.0;
#if FIGURE_PROFILE == 2
  float front = p.z > -.24 ? 1.0 : -1.0;
  float swing = sin(t * rate + phase + (side * front > 0.0 ? 0.0 : 3.14159265)) * effort;
  float leg = 1.0 - smoothstep(.29, .50, y);
  p.z += swing * leg * .32;
  p.y += max(0.0, -swing) * .12 * leg;
  float neck = smoothstep(.57, .81, y) * smoothstep(.19, .72, p.z);
  p.y += neck * (.037 * sin(t * rate * 1.8 + phase) * effort + .023 * sin(t * 2.45 + phase));
  p.x += neck * figureGesture.x * .059 * sin(t * 3.6);
  p.y += abs(w) * .062 * effort;
#elif FIGURE_PROFILE == 3
  p.x += sin(t * 2.4) * y * y * (.021 + .014 * figureGesture.x);
  p.y += abs(w) * effort * .061 + smoothstep(.36, .86, y) * sin(t * 3.0) * .012;
#else
  float leg = 1.0 - smoothstep(.06, .48, y);
#if FIGURE_PROFILE == 0
  float arm = smoothstep(.106, .222, abs(x)) * smoothstep(.41, .56, y);
  float shoulder = .124;
#else
  float arm = smoothstep(.137, .288, abs(x)) * smoothstep(.42, .53, y) * smoothstep(.02, .10, p.z + .08);
  float shoulder = .145;
#endif
  arm *= 1.0 - smoothstep(.73, .82, y);
  float armSwing = (-side * w * effort * .45) - figureGesture.y * .57;
  if (side > 0.0) armSwing -= figureGesture.x * (.32 + .1 * sin(t * 7.1)) + figureGesture.z * .76;
  vec3 hand = p;
  hand.yz = vec2(h * .685, .00) + figRotate(p.yz - vec2(h * .685, .00), armSwing);
  hand.xy = vec2(h * shoulder * side, h * .685) + figRotate(hand.xy - vec2(h * shoulder * side, h * .685),
    side * (-.44 + figureGesture.y * .24 + (side > 0.0 ? figureGesture.w * (1.20 + .19 * sin(t * 9.0)) : 0.0)));
  p = mix(p, hand, arm);
  p.z += w * side * effort * leg * .18;
  p.y += max(0.0, w * side) * leg * effort * .089;
  float chest = smoothstep(.40, .59, y) * (1.0 - smoothstep(.71, .86, y));
  p.z *= 1.0 + chest * .046 * sin(t * 2.8);
  float head = smoothstep(.72, .87, y);
  p.y += sin(t * 9.4) * figureGesture.x * .014 * head;
  p.x += sin(t * 2.2) * head * .022 * (.22 + figureGesture.x);
  p.y += abs(w) * effort * .035;
#endif
  return p;
}
`;
const profiles: Record<Profile, number> = { human: 0, santa: 1, deer: 2, snow: 3 };

/** Ein Uniform-Satz pro Klon, gleicher Shader-Cache-Key pro Anatomie. Die Shadow-Map benutzt dieselbe Pose. */
export function bindFigureMotion(model: T.Group, profile: Profile) {
  const h = new T.Box3().setFromObject(model).getSize(new T.Vector3()).y;
  const motion = new T.Vector4(0, 0, 7, 0), gesture = new T.Vector4(), size = new T.Vector4(h, 0, 0, 0);
  function patch(mat: T.Material, normal: boolean) {
    mat.customProgramCacheKey = () => `figure-027-${profile}-${normal}`;
    mat.onBeforeCompile = shaderInfo => {
      shaderInfo.uniforms.figureMotion = { value: motion };
      shaderInfo.uniforms.figureGesture = { value: gesture };
      shaderInfo.uniforms.figureSize = { value: size };
      shaderInfo.vertexShader = `#define FIGURE_PROFILE ${profiles[profile]}\n${shader}\n${shaderInfo.vertexShader}`
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = figBend(transformed);');
      if (normal) shaderInfo.vertexShader = shaderInfo.vertexShader.replace('#include <beginnormal_vertex>', /* glsl */`
#include <beginnormal_vertex>
vec3 n = normalize(objectNormal);
vec3 tangent1 = normalize(cross(abs(n.y) < .82 ? vec3(0.,1.,0.) : vec3(1.,0.,0.), n));
vec3 tangent2 = cross(n, tangent1);
vec3 bendOrigin = figBend(position);
objectNormal = normalize(cross(figBend(position + .006 * tangent1) - bendOrigin,
  figBend(position + .006 * tangent2) - bendOrigin));
`);
    };
  }
  model.traverse(o => {
    if (!(o instanceof T.Mesh) || o.name === 'model-santa-sack') return;
    const elevated = (m: T.Material) => { const clone = m.clone(); patch(clone, true); return clone; };
    o.material = Array.isArray(o.material) ? o.material.map(elevated) : elevated(o.material);
    const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
    patch(depth, false); o.customDepthMaterial = depth;
  });
  return { motion, gesture };
}

/** CPU-Gegenstück zur Hufdeformation: Spurpunkt bleibt bei animiertem Huf, nicht bei der Ersatzfigur. */
export function moveDeerHoof(p: T.Vector3, rest: T.Vector3, state: T.Vector4, height = 2.46) {
  const [t, effort, rate, phase] = state.toArray();
  const diagonal = (rest.x >= 0) === (rest.z > -.24);
  const s = Math.sin(t * rate + phase + (diagonal ? 0 : Math.PI)) * effort;
  const leg = 1 - T.MathUtils.smoothstep(rest.y / height, .29, .50);
  return p.copy(rest).add(new T.Vector3(0, Math.max(0, -s) * .12 * leg + Math.abs(Math.sin(t * rate + phase)) * .062 * effort, s * leg * .32));
}

export function deerHoof(model: T.Group, side: number) {
  const p = new T.Vector3(), sum = new T.Vector3(); let count = 0;
  model.traverse(o => {
    if (!(o instanceof T.Mesh)) return;
    const a = o.geometry.getAttribute('position');
    for (let i = 0; i < a.count; i++) {
      p.fromBufferAttribute(a, i);
      if (p.y < .10 && p.z < -.48 && p.x * side > 0) { sum.add(p); count++; }
    }
  });
  return count ? sum.multiplyScalar(1 / count).setY(0) : new T.Vector3(side * .18, 0, -.99);
}
