import * as T from 'three';
import type { Built, Quality } from '../core/types';
import { GLOBE_RADIUS } from '../config/layout';

/** A single screen-space transmission layer represents the glass + water/glycerin path. */
export function buildGlobe(q: Quality): Built {
  const fluidGlass = new T.MeshPhysicalMaterial({
    color: 0xffffff, transmission: 1, ior: 1.5, thickness: 17,
    attenuationColor: new T.Color(0xc8f1ed), attenuationDistance: 170,
    roughness: .038, specularIntensity: 1, clearcoat: .18, clearcoatRoughness: .028,
    depthWrite: false,
  });
  fluidGlass.envMapIntensity = 1.45;
  fluidGlass.onBeforeCompile = (shader) => {
    shader.vertexShader = 'varying float glassLatitude;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n glassLatitude = normalize(position).y;');
    // Near the opaque socket there is almost no refracted path through the water.
    // Taper the screen-space offset there to avoid sampling outside the actual vessel.
    shader.fragmentShader = 'varying float glassLatitude;\n' + shader.fragmentShader.replace('#include <transmission_fragment>',
      T.ShaderChunk.transmission_fragment.replace('material.thickness = thickness;',
        'material.thickness = thickness * mix(.10, 1., smoothstep(-.78,-.20,glassLatitude));'));
  };
  // The air/glass interface controls Fresnel (1.50); the much smaller water-side path
  // is approximated by a short effective refraction ray rather than sampling a second shell.
  const fallback = new T.MeshPhysicalMaterial({ color: 0xd4f3fa, ior: 1.5, roughness: .09,
    transparent: true, opacity: .14, depthWrite: false, clearcoat: .35 });
  const root = new T.Mesh(new T.SphereGeometry(GLOBE_RADIUS + .16, 128, 80), q === 'low' ? fallback : fluidGlass);
  root.name = 'globe-glass';
  root.renderOrder = 10;
  const center = new T.Vector3(), eye = new T.Vector3();
  root.onBeforeRender = (renderer, scene, camera) => {
    fluidGlass.envMap = fallback.envMap = scene.environment;
    root.getWorldPosition(center); camera.getWorldPosition(eye);
    // Update the material for the next render-list build. Interior views need no
    // transmission pass since the camera only sees the back faces of this shell.
    root.material = renderer.transmissionResolutionScale <= .3 || center.distanceToSquared(eye) < GLOBE_RADIUS ** 2
      ? fallback : fluidGlass;
  };
  return { root };
}
