import * as T from 'three';
import type { Built, Quality } from '../core/types';
import { GLOBE_RADIUS } from '../config/layout';

/** Kugel in Dorfmetern, lokaler Mittelpunkt (0,0,0). */
export function buildGlobe(q: Quality): Built {
  const root = new T.Mesh(new T.SphereGeometry(GLOBE_RADIUS, q === 'low' ? 40 : 64, q === 'low' ? 24 : 40),
    q === 'low'
      ? new T.MeshStandardMaterial({ color: 0xc3e6f4, transparent: true, opacity: .13, roughness: .12, depthWrite: false })
      : new T.MeshPhysicalMaterial({ color: 0xe7f5ff, transmission: 1, ior: 1.43, thickness: 1.25,
        transparent: true, opacity: .30, roughness: .079, depthWrite: false, clearcoat: 1, clearcoatRoughness: .045 }));
  root.name = 'globe-glass';
  root.renderOrder = 10;
  // Handgezogener Lichtsaum: aus der Nähe und im Dorf nicht sichtbar (Vorderseiten).
  const rim = new T.Mesh(new T.SphereGeometry(GLOBE_RADIUS + .038, 48, 32), new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { tint: { value: new T.Color(0xc9e7ff) } },
    vertexShader: `varying vec3 n; varying vec3 eye;
      void main(){ vec4 p=modelViewMatrix*vec4(position,1.); n=normalMatrix*normal;
      eye=-p.xyz; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `uniform vec3 tint; varying vec3 n; varying vec3 eye;
      void main(){ vec3 N=normalize(n); float rim=pow(1.-clamp(dot(N,normalize(eye)),0.,1.),4.);
      float pane=pow(max(0.,dot(N,normalize(vec3(-.72,.47,.42)))),35.);
      gl_FragColor=vec4(tint,.37*rim+.19*pane);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  rim.renderOrder = 11;
  root.add(rim);
  return { root };
}
