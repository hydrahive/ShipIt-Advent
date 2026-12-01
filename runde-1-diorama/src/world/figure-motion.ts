import * as T from 'three';

type Profile = 'human' | 'santa' | 'deer' | 'snow' | 'resident';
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
  float front = p.z > -.32 ? 1.0 : -1.0;
  float cycle = t * rate + phase + (side * front > 0.0 ? 0.0 : 3.14159265);
  float joint = sin(cycle), lift = max(0.0, cos(cycle));
  bool fore = front > 0.0;
  vec2 hip = vec2(h * (fore ? .505 : .554), fore ? .19 : -.82);
  vec2 knee = vec2(h * (fore ? .265 : .242), fore ? .19 : -.86);
  float lower = 1.0 - smoothstep(knee.x - .10, knee.x + .10, p.y);
  vec2 foot = knee + figRotate(p.yz - knee, lower * lift * effort * (fore ? .80 : -.71));
  foot = hip + figRotate(foot - hip, -joint * effort * (fore ? .32 : .28));
  float weight = 1.0 - smoothstep(h * .325, hip.x, p.y);
  p.yz = mix(p.yz, foot, weight);
  p.y = max(0.0, p.y);
  float neck = smoothstep(.57, .81, y) * smoothstep(.19, .72, p.z);
  p.y += neck * (.037 * sin(t * rate * 1.8 + phase) * effort + .023 * sin(t * 2.45 + phase));
  p.x += neck * figureGesture.x * .059 * sin(t * 3.6);
  p.y += abs(w) * .046 * effort;
#elif FIGURE_PROFILE == 3
  // Der Schnee bleibt starr. Nur der Schwerpunkt kippt leicht über dem Standfuß.
  p.xy = figRotate(p.xy, sin(t * 2.4) * (.012 + .008 * figureGesture.x));
#else
  vec3 rest = p;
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
#if FIGURE_PROFILE == 4
  float relax = .025; // Die neuen Vorlagen haben bereits hängende Arme.
#else
  float relax = .57;
#endif
#endif
  vec3 hand = p - shoulder;
  float wave = side > 0.0 ? figureGesture.w : 0.0;
  hand.xy = figRotate(hand.xy, side * (-relax + wave * (2.26 + .18 * sin(t * 9.0))));
  hand.yz = figRotate(hand.yz, side * w * effort * .38 - .115
    - .88 * figureGesture.z - .53 * figureGesture.y - (side > 0.0 ? .29 * figureGesture.x : 0.0));
  p = mix(p, shoulder + hand, arm);
  float hipY = .49 * h, kneeY = .252 * h;
  float swing = -side * w * effort * .42;
  float recover = max(0.0, side * cos(t * rate + phase));
  vec2 knee = vec2(kneeY, .01 * h), hip = vec2(hipY, -.019 * h);
  float shin = 1.0 - smoothstep(kneeY - .068, kneeY + .068, rest.y);
  vec2 step = knee + figRotate(rest.yz - knee, shin * recover * effort * .85);
  step = hip + figRotate(step - hip, swing);
#if FIGURE_PROFILE == 1
  // Mantel und Saum bleiben am Becken; die sichtbaren Stiefel laufen darunter.
  float weight = 1.0 - smoothstep(.122, .237, y);
#else
  float weight = (1.0 - smoothstep(.305, .495, y)) * smoothstep(.012, .075, abs(x));
#endif
  p.yz += (step - rest.yz) * weight;
  p.y = max(0.0, p.y);
  float chest = smoothstep(.40, .59, y) * (1.0 - smoothstep(.71, .86, y));
  p.z *= 1.0 + chest * .046 * sin(t * 2.8);
  float head = smoothstep(.72, .87, y);
  p.y += sin(t * 9.4) * figureGesture.x * .014 * head;
  p.x += sin(t * 2.2) * head * .022 * (.22 + figureGesture.x);
  p.y += smoothstep(.10, .45, y) * abs(w) * effort * .025;
#endif
#if FIGURE_PROFILE == 4
  p.xy = figRotate(p.xy, sin(t * 2.85) * figureGesture.y * .024);
#endif
  return p;
}
`;
const profiles: Record<Profile, number> = { human: 0, santa: 1, deer: 2, snow: 3, resident: 4 };

/** Ein Uniform-Satz pro Klon, gleicher Shader-Cache-Key pro Anatomie. Die Shadow-Map benutzt dieselbe Pose. */
export function bindFigureMotion(model: T.Group, profile: Profile) {
  const h = new T.Box3().setFromObject(model).getSize(new T.Vector3()).y;
  const motion = new T.Vector4(0, 0, 7, 0), gesture = new T.Vector4(), size = new T.Vector4(h, 0, 0, 0);
  function patch(mat: T.Material, normal: boolean, fur = false) {
    mat.customProgramCacheKey = () => `figure-look-${profile}-${normal}-${fur}`;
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
      if (normal && profile === 'santa') {
        // Project cloth in rest space so the grain follows the animated coat.
        shaderInfo.vertexShader = `varying vec3 vClothRest;\n${shaderInfo.vertexShader}`
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvClothRest = position;');
        shaderInfo.fragmentShader = `varying vec3 vClothRest;
          float clothHeight(vec3 v) {
            vec3 q = v * 590.0;
            return .39 * sin(q.x + q.z + .7 * sin(q.y * .37)) * cos(q.y + .6 * sin(q.z))
              + .24 * sin(dot(v, vec3(137., 98., 111.))) * cos(dot(v, vec3(-34., 161., 88.)))
              + .15 * cos(dot(v, vec3(258., -70., 231.)));
          }\n${shaderInfo.fragmentShader}`.replace('#include <normal_fragment_maps>', `
          #include <normal_fragment_maps>
          // Warm red textile only: preserve the sculpted face, beard and boots.
          float wool = smoothstep(.058, .23, diffuseColor.r - 1.65 * diffuseColor.g)
            * (1.0 - smoothstep(.14, .23, diffuseColor.g));
          float height = clothHeight(vClothRest);
          float footprint = max(length(dFdx(vClothRest)), length(dFdy(vClothRest)));
          float bandLimit = 1.0 - smoothstep(.003, .012, footprint);
          vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
          vec3 tangentX = cross(dy, normal), tangentY = cross(normal, dx);
          float determinant = dot(dx, tangentX);
          vec3 relief = sign(determinant) * (dFdx(height) * tangentX + dFdy(height) * tangentY);
          normal = normalize(max(abs(determinant), 1e-8) * normal - relief * (.0011 * bandLimit * wool));
          diffuseColor.rgb *= 1.0 + wool * bandLimit * height * .16;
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

/** CPU-Gegenstück der Gelenkkette (Shader-Profil deer), inklusive Rumpfhub. */
export function moveDeerHoof(p: T.Vector3, rest: T.Vector3, state: T.Vector4, height = 2.46) {
  const [t, effort, rate, phase] = state.toArray();
  const fore = rest.z > -.32, diagonal = (rest.x >= 0) === fore;
  const base = t * rate + phase, cycle = base + (diagonal ? 0 : Math.PI);
  const hipY = height * (fore ? .505 : .554), hipZ = fore ? .19 : -.82;
  const kneeY = height * (fore ? .265 : .242), kneeZ = fore ? .19 : -.86;
  const lower = 1 - T.MathUtils.smoothstep(rest.y, kneeY - .10, kneeY + .10);
  const a = lower * Math.max(0, Math.cos(cycle)) * effort * (fore ? .80 : -.71);
  const y = kneeY + Math.cos(a) * (rest.y - kneeY) - Math.sin(a) * (rest.z - kneeZ);
  const z = kneeZ + Math.sin(a) * (rest.y - kneeY) + Math.cos(a) * (rest.z - kneeZ);
  const b = -Math.sin(cycle) * effort * (fore ? .32 : .28);
  const weight = 1 - T.MathUtils.smoothstep(rest.y, height * .325, hipY);
  return p.set(rest.x,
    Math.max(0, T.MathUtils.lerp(rest.y, hipY + Math.cos(b) * (y - hipY) - Math.sin(b) * (z - hipZ), weight))
      + deerBodyLift(base, effort),
    T.MathUtils.lerp(rest.z, hipZ + Math.sin(b) * (y - hipY) + Math.cos(b) * (z - hipZ), weight));
}

export const deerBodyLift = (phase: number, effort: number) => Math.abs(Math.sin(phase)) * .046 * effort;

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
