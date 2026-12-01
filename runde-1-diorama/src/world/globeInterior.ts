import * as T from 'three';
import { DESK_UNITS_SCALE, DESK_FRAME_OFFSET_Y, VILLAGE_FAR } from '../config/layout';
import { moonDirection } from './moon';
import { nightSky } from './nightSky';

/** Cached optical proxy: photograph the actual desk once, without the miniature.
 * The apparent viewpoint is raised to keep the tabletop visible over the opaque
 * foundation. It is not a second view of the playable scene or a post effect. */
export function globeInterior(desk: T.Group, scene: T.Scene) {
  const room = new T.Scene();
  room.background = new T.Color(0x393042);
  room.environment = scene.environment;
  const cabin = Boolean(desk.getObjectByName('cabin'));
  room.environmentIntensity = cabin ? .13 : .66;
  if (!cabin) {
    room.add(new T.HemisphereLight(0xd2e4ff, 0xa59595, 1.8));
    const key = new T.DirectionalLight(0xffe6ce, 2.4);
    key.position.set(-15, 30, 20); room.add(key);
  }
  const target = new T.WebGLCubeRenderTarget(128, { type: T.HalfFloatType,
    generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
  const capture = new T.CubeCamera(DESK_UNITS_SCALE, VILLAGE_FAR, target);
  capture.position.set(22, 38, 172).multiplyScalar(DESK_UNITS_SCALE);
  capture.position.y += DESK_FRAME_OFFSET_Y;
  room.add(capture);

  const material = new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: { roomMap: { value: target.texture }, moonDir: { value: moonDirection } },
    vertexShader: `varying vec3 shellPos, shellNormal;
      void main() {
        shellNormal = mat3(modelMatrix) * normal;
        shellPos = (modelMatrix * vec4(position, 1.)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `uniform samplerCube roomMap;
      ${nightSky}
      varying vec3 shellPos, shellNormal;
      void main() {
        vec3 n = normalize(shellNormal);
        vec3 ray = normalize(shellPos - cameraPosition);
        float incidence = max(0., dot(n, ray));
        // Bounded parallax and curvature, with a lowered apparent horizon so
        // the warm candle and the cool window fit in one upward-facing view.
        vec3 bend = normalize(mix(ray, n, .18) - vec3(0., .72, 0.));
        vec3 desk = textureLod(roomMap, bend, 0.85 + .8 * (1. - incidence)).rgb;
        float rim = .07 + .24 * pow(1. - incidence, 3.);
        vec3 room = mix(desk * .81, vec3(.24,.34,.44), rim);
        gl_FragColor = vec4(horizonReflection(room, ray), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const textures = new Set<T.Texture>();
  desk.traverse(object => {
    if (!(object instanceof T.Mesh)) return;
    for (const mat of Array.isArray(object.material) ? object.material : [object.material]) {
      if (mat.map instanceof T.Texture) textures.add(mat.map);
    }
  });
  let captured = false;
  return {
    material,
    ready(renderer: T.WebGLRenderer, now: number) {
      if (!captured && ([...textures].every(texture => texture.image) || now >= 8)) {
        const snapshot = desk.clone();
        snapshot.visible = true;
        if (cabin) snapshot.traverse(o => { if (o instanceof T.Light) o.castShadow = false; });
        room.add(snapshot);
        capture.update(renderer, room);
        snapshot.removeFromParent();
        captured = true;
      }
      return captured;
    },
  };
}
