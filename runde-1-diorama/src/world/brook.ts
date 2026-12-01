import * as T from 'three';
import { BRIDGE, BROOK } from '../config/layout';
import type { Built } from '../core/types';
import { Cutouts, box, part } from './craft';
import { bridgeY, brookX, brookY } from './outerTerrain';
import { walnut } from './walnut';

export function buildBrook(root: T.Group, colliders: NonNullable<Built['colliders']>, terrain: (x: number,z: number) => number) {
  const pos: number[] = [], uv: number[] = [], ix: number[] = [], columns = 10, rows = 142;
  for (let j=0; j<=rows; j++) {
    const t=j/rows, z=T.MathUtils.lerp(BROOK.fromZ,BROOK.toZ,t);
    const width=BROOK.halfWidth*Math.min(1,.15 + Math.min(t,1-t)*32);
    for (let i=0; i<=columns;i++) {
      const u=i/columns;
      pos.push(brookX(z)+(u*2-1)*width,brookY(z),z); uv.push(u,z);
      if (j&&i) {
        const a=j*(columns+1)+i;
        ix.push(a-columns-2,a-1,a-columns-1,a-columns-1,a-1,a);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2)); geo.setIndex(ix); geo.computeVertexNormals();
  const time={value:0};
  const water=new T.MeshStandardMaterial({roughness:.27,metalness:.18,side:T.DoubleSide});
  water.onBeforeCompile=shader=>{
    shader.uniforms.brookTime=time;
    shader.vertexShader='varying vec2 brookUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n brookUV=uv;');
    shader.fragmentShader='varying vec2 brookUV; uniform float brookTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float edge = smoothstep(.60,.91,abs(brookUV.x*2.-1.) + .087*sin(brookUV.y*1.1));
      float ripple = sin(brookUV.y * 8. - brookTime * 2.8 + 2. * sin(brookUV.x * 23. + brookUV.y));
      diffuseColor.rgb *= mix(vec3(.022,.095,.15) * (.79 + .19 * ripple),vec3(.39,.64,.77),edge);
    `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      normal = normalize(normal + mat3(viewMatrix)*vec3(.10*sin(brookUV.x*44.+brookUV.y*3.-brookTime*3.),0.,.065*ripple));
    `);
  };
  const stream=part(root,geo,water); stream.name='brook-water'; stream.receiveShadow=true;
  const b=new Cutouts();
  for (let i=-16;i<=16;i++) {
    const dx=i*.399, x=BRIDGE.x+dx;
    const ramp=T.MathUtils.smoothstep(Math.abs(dx),BRIDGE.halfLength-1.25,BRIDGE.halfLength);
    const top=Math.max(terrain(x,BRIDGE.z),T.MathUtils.lerp(bridgeY,terrain(x,BRIDGE.z),ramp));
    b.add(box(.403,.24,BRIDGE.halfWidth*2+.13),[0xad8763,0x92755e,0xb0947c][(i+18)%3],x,top-.12,BRIDGE.z);
  }
  for (const side of [-1,1]) {
    const z=BRIDGE.z+side*BRIDGE.halfWidth;
    for (let i=-2;i<=2;i++) b.add(box(.17,1.30,.18),0x92654e,BRIDGE.x+i*2.35,bridgeY+.62,z);
    for (const y of [.57,1.19]) b.add(box(10.15,.12,.17),0xa48164,BRIDGE.x,bridgeY+y,z);
    colliders.push({type:'box',min:[BRIDGE.x-5.08,bridgeY-.34,z-.09],max:[BRIDGE.x+5.08,bridgeY+1.23,z+.09]});
  }
  const wood=walnut(.8,2,false); wood.vertexColors=true;
  const bridge=b.finish(root,wood); bridge.name='brook-bridge'; bridge.castShadow=bridge.receiveShadow=true;
  return (t:number) => { time.value=t; };
}
