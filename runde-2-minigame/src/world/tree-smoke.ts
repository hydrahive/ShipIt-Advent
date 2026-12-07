import * as THREE from 'three';

// Ein gemeinsamer Billboard-Pass für alle Dochte; nur während des Auspustens sichtbar.
export function createTreeSmoke(count: number) {
  const geometry = new THREE.PlaneGeometry(1, 1);
  const ages = new THREE.InstancedBufferAttribute(new Float32Array(count).fill(1), 1)
    .setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('smokeAge', ages);
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `
      attribute float smokeAge;
      varying vec2 vUv;
      varying float vAge;
      void main() {
        vUv = uv;
        vAge = smokeAge;
        vec4 wick = modelViewMatrix * instanceMatrix * vec4(0., 0., 0., 1.);
        wick.xy += vec2((uv.x - .5) * .14, uv.y * .28);
        gl_Position = projectionMatrix * wick;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      varying float vAge;
      void main() {
        if (vAge >= 1.) discard;
        float rise = .74 * vAge;
        float y = vUv.y;
        float head = rise + .20 * smoothstep(0., .14, vAge);
        float tail = max(0., rise - .36 * (1. - vAge));
        float flow = smoothstep(tail, tail + .11, y) * (1. - smoothstep(head - .08, head, y));
        float curl = .18 * y + (.055 + .085 * y) * sin(21. * y - 10. * vAge) * smoothstep(0., .24, y);
        float width = .023 + .07 * y + .021 * vAge;
        float x = (vUv.x - .5 - curl) / width;
        float alpha = exp(-x * x) * flow * (1. - smoothstep(.47, 1., vAge));
        if (alpha < .007) discard;
        gl_FragColor = vec4(.53, .49, .43, .64 * alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.name = 'tree-smoke';
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  mesh.visible = false;
  return { mesh, ages };
}
