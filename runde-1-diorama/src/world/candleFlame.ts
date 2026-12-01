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
        float x = 2. * wickUv.x - 1. - lean * y * y;
        float width = .91 * sqrt(max(0., y)) * (1. - y);
        float edge = 1. - smoothstep(max(0., width - .075), width + .045, abs(x));
        float opacity = edge * smoothstep(.015,.13,y) * (1. - smoothstep(.86,.99,y)) * glow;
        vec3 amber = mix(vec3(2.15,.42,.045), vec3(2.8,1.24,.24), smoothstep(.16,.43,y));
        float core = (1. - smoothstep(0., max(.08, width), abs(x))) * smoothstep(.13,.3,y) * (1. - smoothstep(.45,.83,y));
        vec3 rgb = mix(amber, vec3(3.55,3.10,1.97), core);
        rgb = mix(vec3(.20,.41,1.05), rgb, smoothstep(.09,.26,y));
        gl_FragColor = vec4(rgb, opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  return new Mesh(geometry, material);
}
