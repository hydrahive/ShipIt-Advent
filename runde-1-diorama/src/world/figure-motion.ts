import * as T from 'three';
import { FEATURES } from '../config/features';
import { moonDirection } from './moon';

type Profile = 'human' | 'santa' | 'deer' | 'snow' | 'resident' | 'quadruped';
const shader = /* glsl */`
uniform vec4 figureMotion;
uniform vec4 figureGesture;
uniform vec4 figureSize;
uniform vec2 figureLook;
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
#elif FIGURE_PROFILE == 5
  // Bei kleinerem Wild und größerem Pferd sind die Gelenke proportional
  // zur Rumpflänge statt in absoluten Rentiermetern positioniert.
  float front = p.z >= 0.0 ? 1.0 : -1.0;
  float cycle = t * rate + phase + (side * front > 0.0 ? 0.0 : 3.14159265);
  float l = figureSize.y;
  vec2 hip = vec2(h*.53, front*l*.25);
  vec2 knee = vec2(h*.255, front*l*.25);
  float lower = 1.0-smoothstep(knee.x-h*.035,knee.x+h*.035,p.y);
  vec2 hoof = knee + figRotate(p.yz-knee, lower*max(0.0,cos(cycle))*effort*(front > 0.0 ? .66 : -.60));
  hoof = hip + figRotate(hoof-hip, -sin(cycle)*effort*.30);
  p.yz = mix(p.yz,hoof,1.0-smoothstep(.31,.53,y));
  p.y = max(0.0,p.y) + abs(w)*h*.016*effort;
  p.y += h*.014*smoothstep(.15,.43,p.z/max(l,.01))*smoothstep(.59,.82,y)*sin(t*rate*1.65+phase)*effort;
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
#if FIGURE_PROFILE == 0 || FIGURE_PROFILE == 4
  // NPC locomotion uses the resting arm silhouette. The broad geometric mask
  // cannot distinguish a bent arm from torso/coat and can drive it upward.
  float gestureWeight = 1.0 - smoothstep(.01, .20, effort);
  wave *= gestureWeight;
#else
  float gestureWeight = 1.0;
#endif
  hand.xy = figRotate(hand.xy, side * (-relax + wave * (2.26 + .18 * sin(t * 9.0))));
#if FIGURE_PROFILE == 0 || FIGURE_PROFILE == 4
  float armSwing = 0.0;
#else
  float armSwing = side * w * effort * .38;
#endif
  hand.yz = figRotate(hand.yz, armSwing - .115 * gestureWeight
    - gestureWeight * (.88 * figureGesture.z + .53 * figureGesture.y + (side > 0.0 ? .29 * figureGesture.x : 0.0)));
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
#if FIGURE_PROFILE == 0 || FIGURE_PROFILE == 4
  // Prevent a low, lateral NPC hand from being animated by the knee chain as well.
  weight *= 1.0 - smoothstep(.19, .27, abs(x));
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
#if FIGURE_PROFILE != 1 && FIGURE_PROFILE != 2 && FIGURE_PROFILE != 5
#if FIGURE_PROFILE == 3
  float neckY = .61 * h;
  float lookWeight = smoothstep(.57, .645, y);
#else
  float neckY = .785 * h;
  float lookWeight = smoothstep(.748, .82, y);
#endif
  vec3 pivot = vec3(0., neckY, 0.);
  vec3 headPos = p - pivot;
  headPos.yz = figRotate(headPos.yz, figureLook.y * lookWeight);
  headPos.xz = figRotate(headPos.xz, -figureLook.x * lookWeight);
  p = pivot + headPos;
#endif
  return p;
}
`;
const profiles: Record<Profile, number> = { human: 0, santa: 1, deer: 2, snow: 3, resident: 4, quadruped: 5 };

/** Ein Uniform-Satz pro Klon, gleicher Shader-Cache-Key pro Anatomie. Die Shadow-Map benutzt dieselbe Pose. */
export function bindFigureMotion(model: T.Group, profile: Profile) {
  const bounds = new T.Box3().setFromObject(model).getSize(new T.Vector3());
  const h = bounds.y;
  const motion = new T.Vector4(0, 0, 7, 0), gesture = new T.Vector4(), size = new T.Vector4(h, bounds.z, 0, 0);
  const look = new T.Vector2();
  const rim = new T.Vector3(.088,.13,.205);
  const outdoorFill = { value: 0 };
  function patch(mat: T.Material, normal: boolean, fur = false) {
    mat.customProgramCacheKey = () => `figure-look-${profile}-${normal}-${fur}-${FEATURES.dorfLook}`;
    mat.onBeforeCompile = shaderInfo => {
      shaderInfo.uniforms.figureMotion = { value: motion };
      shaderInfo.uniforms.figureGesture = { value: gesture };
      shaderInfo.uniforms.figureSize = { value: size };
      shaderInfo.uniforms.figureLook = { value: look };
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
      if (normal && !FEATURES.dorfLook) {
        shaderInfo.uniforms.figureRim = { value: rim };
        shaderInfo.fragmentShader = `uniform vec3 figureRim;\n${shaderInfo.fragmentShader}`
          .replace('#include <opaque_fragment>', `
            // Oben hinten etwas stärker; kein separates Licht und kein zweiter Pass.
            float rimEdge = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.6);
            float rimSide = .28 + .72 * smoothstep(-.30, .65, dot(normal, normalize(vec3(-.43,.83,-.35))));
            outgoingLight += figureRim * diffuseColor.rgb * rimEdge * rimSide;
            #include <opaque_fragment>
          `);
      }
      if (normal && profile === 'santa') {
        // Project cloth in rest space so the grain follows the animated coat.
        shaderInfo.vertexShader = `varying vec3 vClothRest;\n${shaderInfo.vertexShader}`
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvClothRest = position;');
        shaderInfo.fragmentShader = `#define D5_CLOTH ${Number(FEATURES.dorfLook)}
          varying vec3 vClothRest;
          float clothHeight(vec3 v) {
            vec3 q = v * 590.0;
            return .39 * sin(q.x + q.z + .7 * sin(q.y * .37)) * cos(q.y + .6 * sin(q.z))
              + .24 * sin(dot(v, vec3(137., 98., 111.))) * cos(dot(v, vec3(-34., 161., 88.)))
              + .15 * cos(dot(v, vec3(258., -70., 231.)));
          }\n${shaderInfo.fragmentShader}`.replace('#include <normal_fragment_maps>', `
          #include <normal_fragment_maps>
          // Selektive Masken in linearem Albedo: warme Haut, neutrales Bartweiß,
          // plus Ruhekoordinaten, damit keine weißen Ärmel als Bart behandelt werden.
          vec3 tone = diffuseColor.rgb;
          float head = smoothstep(1.19, 1.34, vClothRest.y) * smoothstep(.015, .105, vClothRest.z);
          float hands = smoothstep(.38, .52, abs(vClothRest.x)) * smoothstep(.58, .71, vClothRest.y)
            * (1.0 - smoothstep(1.01, 1.14, vClothRest.y));
          float skin = max(head, hands) * smoothstep(.07,.17,tone.r-tone.b)
            * smoothstep(.085,.20,tone.g) * (1.0-smoothstep(.15,.26,tone.r-tone.g));
          float beard = head * (1.0-smoothstep(1.48,1.56,vClothRest.y))
            * smoothstep(.22,.52,tone.b) * (1.0-smoothstep(.13,.25,tone.r-tone.b));
          float wool = smoothstep(.058, .23, diffuseColor.r - 1.65 * diffuseColor.g)
            * (1.0 - smoothstep(.14, .23, diffuseColor.g));
          #if D5_CLOTH
          // Neutrale, helle Fasern am Saum und an den Bündchen, ohne Haut/Schwarzleder.
          float trim = smoothstep(.18,.48,min(tone.r,min(tone.g,tone.b))) * (1.0-skin) * (1.0-beard);
          #endif
          vec3 rest = vClothRest;
          float pores = sin(dot(rest,vec3(1071.,731.,569.))) * sin(dot(rest,vec3(-913.,533.,811.)));
          float strands = sin(rest.x * 880.0 + rest.z * 425.0 + 1.9*sin(rest.y*53.0)
            + 2.2*sin(rest.x*31.0-rest.z*33.0)) * (.68 + .32*sin(rest.y*94.0));
          float height = clothHeight(rest);
          float footprint = max(length(dFdx(vClothRest)), length(dFdy(vClothRest)));
          float bandLimit = 1.0 - smoothstep(.003, .012, footprint);
          vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
          vec3 tangentX = cross(dy, normal), tangentY = cross(normal, dx);
          float determinant = dot(dx, tangentX);
          float detailX = dFdx(height)*wool*.0011 + dFdx(pores)*skin*.00014 + dFdx(strands)*beard*.00032;
          float detailY = dFdy(height)*wool*.0011 + dFdy(pores)*skin*.00014 + dFdy(strands)*beard*.00032;
          #if D5_CLOTH
          // Zweite, kürzere Faserstruktur für Pelz; der Bart behält seine längeren Strähnen.
          float nap = sin(dot(rest,vec3(755.,421.,317.))) * cos(dot(rest,vec3(396.,713.,-238.)));
          detailX += trim * dFdx(nap) * .00029 + beard * dFdx(strands) * .00022;
          detailY += trim * dFdy(nap) * .00029 + beard * dFdy(strands) * .00022;
          #endif
          vec3 relief = sign(determinant) * (detailX * tangentX + detailY * tangentY);
          normal = normalize(max(abs(determinant), 1e-8) * normal - relief * bandLimit);
          diffuseColor.rgb *= 1.0 + bandLimit * (wool * height * .16 + skin * pores * .025 + beard * strands * .075);
          #if D5_CLOTH
          diffuseColor.rgb *= 1.0 + bandLimit * (wool * height * .10 + trim * nap * .075 + beard * strands * .055);
          #endif
        `)
          .replace('#include <lights_physical_fragment>', `
            #include <lights_physical_fragment>
            material.roughness = mix(material.roughness, .51, skin * .8);
            #if D5_CLOTH
            material.roughness = mix(material.roughness, .96, max(wool, max(beard, trim)));
            #else
            material.roughness = mix(material.roughness, .76, beard * .85);
            #endif
          `).replace('#include <lights_fragment_end>', `
            #include <lights_fragment_end>
            float faceEdge = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.0);
            // Approximate diffuse wrap without creating a light or a second pass.
            reflectedLight.indirectDiffuse += skin * faceEdge * diffuseColor.rgb * vec3(.115, .040, .023);
            vec3 fibre = normalize(dFdy(-vViewPosition) * dFdx(vClothRest.y) - dFdx(-vViewPosition) * dFdy(vClothRest.y) + vec3(1e-6));
            #if !D5_CLOTH
            reflectedLight.indirectSpecular += vec3(.024,.022,.020) * beard * faceEdge
              * (1.0 - abs(dot(fibre, normalize(vViewPosition))));
            #endif
          `);
      }
      if (normal && FEATURES.dorfLook && mat instanceof T.MeshStandardMaterial) {
        shaderInfo.uniforms.figureOutdoorFill = outdoorFill;
        shaderInfo.uniforms.figureMoonDirection = { value: moonDirection };
        shaderInfo.fragmentShader = `uniform float figureOutdoorFill;
          uniform vec3 figureMoonDirection;
          ${shaderInfo.fragmentShader}`.replace('#include <aomap_fragment>', `
            #include <aomap_fragment>
            // Trim studio-map/hemisphere fill, especially on the moon-averted side.
            // This only subtracts indirect light; actual moon, shadows and local lamps stay intact.
            vec3 moonV = mat3(viewMatrix) * figureMoonDirection;
            float moonFacing = smoothstep(-.30, .65, dot(nonPerturbedNormal, moonV));
            reflectedLight.indirectDiffuse *= mix(1., mix(.19, .60, moonFacing), figureOutdoorFill);
            reflectedLight.indirectSpecular *= mix(1., .25, figureOutdoorFill);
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
    o.onBeforeRender = (_renderer, scene) => {
      outdoorFill.value = scene.userData.figureIndoor === true ? 0 : 1;
      if (scene.userData.figureIndoor === true) rim.set(.21,.12,.063);
      else rim.set(.088,.13,.205);
    };
    const elevated = (m: T.Material) => { const clone = m.clone(); patch(clone, true, !!o.geometry.getAttribute('reflectedFurUV') && m instanceof T.MeshStandardMaterial && !!m.map); return clone; };
    o.material = Array.isArray(o.material) ? o.material.map(elevated) : elevated(o.material);
    const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
    patch(depth, false); o.customDepthMaterial = depth;
  });
  return { motion, gesture, look };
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
