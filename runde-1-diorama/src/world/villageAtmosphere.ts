import * as T from 'three';
import { GLOBE_CENTER, GLOBE_RADIUS } from '../config/layout';

import { FEATURES } from '../config/features';

const globeCenter = new T.Vector3().copy(GLOBE_CENTER);
/** Lead #033: gemeinsamer Regler für den Dorf-Dunst (1 = Standard, 0 = aus), z. B. für Qualität/Tests. */
export const villageFogScale = { value: 1 };

/** Aerial perspective stays on the miniature, never fogging the full-size room. */
export function villageAtmosphere(root: T.Object3D) {
  const shaded = new Set<T.Material>();
  root.traverse((object) => {
    if (!(object instanceof T.Mesh)) return;
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      if (!(material instanceof T.MeshStandardMaterial) || material.transparent || shaded.has(material)) continue;
      shaded.add(material);
      const compile = material.onBeforeCompile;
      const cacheKey = material.customProgramCacheKey();
      material.customProgramCacheKey = () => `${cacheKey}/village-aerial-perspective`;
      material.onBeforeCompile = function (shader, renderer) {
        compile.call(this, shader, renderer);
        shader.vertexShader = 'varying float villageY;\n' + shader.vertexShader.replace('#include <project_vertex>', `
          #include <project_vertex>
          vec4 villageLocal = vec4(transformed, 1.);
          #ifdef USE_INSTANCING
            villageLocal = instanceMatrix * villageLocal;
          #endif
          villageY = (modelMatrix * villageLocal).y;
        `);
        shader.uniforms.miniCenter = { value: globeCenter };
        shader.uniforms.miniRadius = { value: GLOBE_RADIUS };
        shader.uniforms.fogScale = villageFogScale;
        shader.fragmentShader = 'varying float villageY; uniform vec3 miniCenter; uniform float miniRadius; uniform float fogScale;\n' + shader.fragmentShader.replace('#include <tonemapping_fragment>', `
          // Limit the path to the part sampled inside the miniature radius, including from the desk.
          float eyeOutside = max(0., length(cameraPosition - miniCenter) - miniRadius);
          float fogPath = max(0., length(vViewPosition) - eyeOutside - 4.);
          float groundMist = 1. - smoothstep(-1., 18., villageY);
          float fogAmt = (1. - exp(-fogPath * (.0023 + .0034 * groundMist))) * smoothstep(-10., -.5, villageY) * fogScale;
          ${FEATURES.dorfLook ? `
          // Start beyond the near foreground; do not lift blacks across the frame.
          fogAmt += .046 * fogScale * smoothstep(13., 49., fogPath) * (1. - smoothstep(.25, 3., villageY));
          ` : ''}
          gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(.23,.31,.44), fogAmt);
          #include <tonemapping_fragment>
        `);
      };
    }
  });
}
