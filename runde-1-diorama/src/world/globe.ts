import * as T from 'three';
import type { Built, Quality } from '../core/types';
import { DESK_UNITS_SCALE, GLOBE_RADIUS } from '../config/layout';
import { globeInterior } from './globeInterior';

/** A single screen-space transmission layer represents the glass + water/glycerin path. */
export function buildGlobe(q: Quality, renderer: T.WebGLRenderer, camera: T.Camera,
  scene: T.Scene, desk?: T.Group): Built {
  const fluidGlass = new T.MeshPhysicalMaterial({
    color: 0xffffff, transmission: 1, ior: 1.5, thickness: 19 * DESK_UNITS_SCALE,
    attenuationColor: new T.Color(0xc8f1ed), attenuationDistance: 170 * DESK_UNITS_SCALE,
    roughness: .018, specularIntensity: 1, clearcoat: 0,
    depthWrite: false,
  });
  fluidGlass.envMapIntensity = 1.45;
  const flame = desk?.getObjectByName('desk-candle-light');
  const candleWorld = { value: new T.Vector3() }, candleFlux = { value: 0 };
  fluidGlass.onBeforeCompile = (shader) => {
    shader.uniforms.candleWorld = candleWorld; shader.uniforms.candleFlux = candleFlux;
    shader.vertexShader = 'varying float glassLatitude; varying vec3 glassWorld;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n glassLatitude = normalize(position).y; glassWorld = (modelMatrix * vec4(position,1.)).xyz;');
    // Near the opaque socket there is almost no refracted path through the water.
    // Taper the screen-space offset there to avoid sampling outside the actual vessel.
    shader.fragmentShader = 'varying float glassLatitude; varying vec3 glassWorld; uniform vec3 candleWorld; uniform float candleFlux;\n' + shader.fragmentShader.replace('#include <transmission_fragment>',
      T.ShaderChunk.transmission_fragment.replace('material.thickness = thickness;',
        'material.thickness = thickness * mix(.10, 1., smoothstep(-.78,-.20,glassLatitude));'))
      .replace('#include <opaque_fragment>', `
        vec3 toFlame = normalize(mat3(viewMatrix) * (candleWorld - glassWorld));
        vec3 viewRay = normalize(vViewPosition);
        vec3 mirrorRay = reflect(-viewRay, normal);
        float shape = smoothstep(.994, .99985, dot(toFlame, mirrorRay));
        float speck = shape * shape * max(0., dot(normal, toFlame));
        outgoingLight += vec3(.96,.38,.085) * speck * candleFlux;
        #include <opaque_fragment>
      `);
  };
  // The air/glass interface controls Fresnel (1.50); the much smaller water-side path
  // is approximated by a short effective refraction ray rather than sampling a second shell.
  const fallback = new T.MeshPhysicalMaterial({ color: 0xd4f3fa, ior: 1.5, roughness: .09,
    transparent: true, opacity: .14, depthWrite: false, clearcoat: .35 });
  const root = new T.Mesh<T.SphereGeometry, T.Material>(new T.SphereGeometry(GLOBE_RADIUS + .16 * DESK_UNITS_SCALE, 128, 80), q === 'low' ? fallback : fluidGlass);
  root.name = 'globe-glass';
  root.renderOrder = 10;
  const center = new T.Vector3(), eye = new T.Vector3();
  const interior = desk && globeInterior(desk, scene);
  fluidGlass.envMap = fallback.envMap = scene.environment;
  let started: number | undefined;
  return { root, update(_dt, time) {
    started ??= time;
    root.getWorldPosition(center); camera.getWorldPosition(eye);
    const inside = center.distanceToSquared(eye) < root.geometry.parameters.radius ** 2;
    if (flame instanceof T.PointLight) {
      flame.getWorldPosition(candleWorld.value);
      candleFlux.value = flame.intensity / (5600 * DESK_UNITS_SCALE ** 2) * .68;
    }
    const hasView = inside && interior?.ready(renderer, time - started);
    root.material = hasView && interior ? interior.material
      : renderer.transmissionResolutionScale <= .3 || inside ? fallback : fluidGlass;
  } };
}
