import * as T from 'three';
import { GLOBE_CENTER, GLOBE_RADIUS } from '../config/layout';

// The terrain's outer vertices also cap this solid; there is no separate floating skirt.
export function foundation(rim: readonly number[]) {
  const slices = rim.length / 3, bands = 40;
  const positions = [...rim], indices: number[] = [];
  for (let k = 1; k < bands; k++) for (let i = 0; i < slices; i++) {
    const offset = i * 3;
    const a = i / slices * Math.PI * 2;
    const latitude = T.MathUtils.lerp(Math.asin((rim[offset + 1] - GLOBE_CENTER.y) / GLOBE_RADIUS), -Math.PI / 2, k / bands);
    const r = Math.cos(latitude) * GLOBE_RADIUS;
    positions.push(r * Math.cos(a), GLOBE_CENTER.y + Math.sin(latitude) * GLOBE_RADIUS, r * Math.sin(a));
  }
  const pole = positions.length / 3;
  positions.push(0, GLOBE_CENTER.y - GLOBE_RADIUS, 0);
  for (let k = 0; k < bands; k++) for (let i = 0; i < slices; i++) {
    const p = k * slices + i, q = k * slices + (i + 1) % slices;
    if (k === bands - 1) indices.push(p, q, pole);
    else indices.push(p, q, p + slices, q, q + slices, p + slices);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  const material = new T.MeshStandardMaterial({ roughness: .88 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = 'varying vec3 bedrockPos;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n bedrockPos = position;');
    shader.fragmentShader = `varying vec3 bedrockPos;
      float hashRock(vec3 p) { return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }
      float rockNoise(vec3 p) {
        vec3 i=floor(p), u=fract(p); u=u*u*(3.-2.*u);
        return mix(mix(mix(hashRock(i),hashRock(i+vec3(1,0,0)),u.x),mix(hashRock(i+vec3(0,1,0)),hashRock(i+vec3(1,1,0)),u.x),u.y),
          mix(mix(hashRock(i+vec3(0,0,1)),hashRock(i+vec3(1,0,1)),u.x),mix(hashRock(i+vec3(0,1,1)),hashRock(i+vec3(1,1,1)),u.x),u.y),u.z);
      }
    ` + shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 p = bedrockPos;
      float coarse = rockNoise(p*.21), fine = rockNoise(p*2.7);
      float level = p.y + (coarse-.5)*4. + (fine-.5)*.8;
      float seams = smoothstep(.26,.69,rockNoise(vec3(p.x*.68,level*.92,p.z*.68)));
      vec3 stone = mix(vec3(.067,.059,.054),vec3(.23,.213,.193),.57*seams+.43*fine);
      vec3 earth = mix(vec3(.075,.042,.024),vec3(.20,.126,.079),.55*coarse+.45*fine);
      vec3 strata = mix(stone,earth,smoothstep(-22.,-18.,level)*(1.-smoothstep(-10.,-7.,level)));
      vec3 snow = mix(vec3(.43,.57,.70),vec3(.76,.83,.88),fine);
      diffuseColor.rgb *= mix(strata,snow,smoothstep(-4.4,-1.2,p.y+(coarse-.5)*3.2));
    `);
  };
  const mesh = new T.Mesh(geometry, material);
  mesh.name = 'globe-foundation';
  return mesh;
}
