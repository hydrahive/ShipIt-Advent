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
  // Erst A-Pose um die Schulter absenken, dann um dieselbe Schulter schwingen.
  // +z ist vorne; positives Arm-Schwingen im yz-Paar zeigt nach hinten.
#if FIGURE_PROFILE == 1
  vec3 shoulder = vec3(.145 * h * side, .735 * h, .016 * h);
  float arm = smoothstep(.143, .208, abs(x)) * smoothstep(.302, .358, y)
    * (1.0 - smoothstep(.735, .834, y));
  float relax = .76;
#else
  vec3 shoulder = vec3(.122 * h * side, .755 * h, 0.0);
  float arm = smoothstep(.127, .213, abs(x)) * smoothstep(.336, .413, y)
    * (1.0 - smoothstep(.715, .794, y));
  float relax = .57;
#endif
  vec3 hand = p - shoulder;
  float wave = side > 0.0 ? figureGesture.w : 0.0;
  hand.xy = figRotate(hand.xy, side * (-relax + wave * (2.26 + .18 * sin(t * 9.0))));
  hand.yz = figRotate(hand.yz, side * w * effort * .38 - .115
    - .88 * figureGesture.z - .53 * figureGesture.y - (side > 0.0 ? .29 * figureGesture.x : 0.0));
  p = mix(p, shoulder + hand, arm);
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
  function patch(mat: T.Material, normal: boolean, fur = false) {
    mat.customProgramCacheKey = () => `figure-n8-${profile}-${normal}-${fur}`;
    mat.onBeforeCompile = shaderInfo => {
      shaderInfo.uniforms.figureMotion = { value: motion };
      shaderInfo.uniforms.figureGesture = { value: gesture };
      shaderInfo.uniforms.figureSize = { value: size };
      shaderInfo.vertexShader = `#define FIGURE_PROFILE ${profiles[profile]}\n${shader}\n${shaderInfo.vertexShader}`
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = figBend(transformed);');
      if (fur) {
        shaderInfo.vertexShader = `attribute vec2 reflectedFurUV; attribute float reflectedFurMix;
          varying vec2 vFurUV; varying float vFurMix;\n${shaderInfo.vertexShader}`.replace('#include <uv_vertex>', `
          #include <uv_vertex>
          vFurUV = (mapTransform * vec3(reflectedFurUV, 1.0)).xy;
          vFurMix = reflectedFurMix;
        `);
        shaderInfo.fragmentShader = `varying vec2 vFurUV; varying float vFurMix;\n${shaderInfo.fragmentShader}`
          .replace('#include <map_fragment>', `
            diffuseColor *= mix(texture2D(map, vMapUv), texture2D(map, vFurUV), vFurMix);
          `);
      }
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
    const elevated = (m: T.Material) => { const clone = m.clone(); patch(clone, true, !!o.geometry.getAttribute('reflectedFurUV') && m instanceof T.MeshStandardMaterial && !!m.map); return clone; };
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
