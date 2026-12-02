import { DoubleSide, Mesh, PlaneGeometry, ShaderMaterial } from 'three';

/** Aufrechter, zur Kamera gewandter Flammenstreifen; Ursprung an der Dochtspitze. */
export function candleFlame() {
  const geometry = new PlaneGeometry(.027, .036).translate(0, .016, 0);
  const material = new ShaderMaterial({
    side: DoubleSide, forceSinglePass: true, transparent: true, depthWrite: false,
    uniforms: { lean: { value: 0 }, glow: { value: 1 } },
    vertexShader: /* glsl */`
      varying vec2 wickUv;
      void main() {
        wickUv = uv;
        vec4 pivot = modelViewMatrix * vec4(0.,0.,0.,1.);
        vec3 up = modelViewMatrix[1].xyz;
        // Lokales Y beibehalten, horizontale Achse in die Bildebene drehen.
        vec3 sideways = cross(up, -pivot.xyz);
        sideways *= inversesqrt(max(dot(sideways, sideways), 1e-8));
        pivot.xyz += up * position.y + sideways * length(modelViewMatrix[0].xyz) * position.x;
        gl_Position = projectionMatrix * pivot;
      }`,
    fragmentShader: /* glsl */`
      uniform float lean, glow;
      varying vec2 wickUv;
      void main() {
        float y = wickUv.y;
        float x = 2. * wickUv.x - 1. - (.26 + lean) * y * y + .22 * y * (1. - y);
        float width = .91 * sqrt(max(0., y)) * (1. - y) * mix(.26, 1., smoothstep(.045,.28,y));
        float edge = 1. - smoothstep(max(0., width - .115), width + .045, abs(x));
        float opacity = edge * smoothstep(.018,.075,y) * (1. - smoothstep(.86,.99,y)) * glow;
        float axial = 1. - smoothstep(.015, max(.035, width), abs(x));
        float hot = axial * smoothstep(.17,.38,y) * (1. - smoothstep(.66,.93,y));
        vec3 rgb = mix(vec3(1.02,.21,.019), vec3(1.38,.83,.082), smoothstep(.06,.68,hot));
        rgb = mix(rgb, vec3(1.52,1.30,.72), smoothstep(.65,1.,hot));
        float blue = (1. - smoothstep(.11,.24,y)) * .91;
        rgb = mix(rgb, vec3(.065,.24,.89), blue);
        float hollow = (1. - smoothstep(.015,.09,abs(x))) * (1. - smoothstep(.04,.23,y));
        opacity *= (1. - .84 * hollow) * mix(.90, .69, smoothstep(.30,.95,y));
        gl_FragColor = vec4(rgb, opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  return new Mesh(geometry, material);
}
