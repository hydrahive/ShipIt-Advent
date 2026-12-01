import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BROOK, HAMLETS } from '../config/layout';
import { box, Cutouts } from './craft';
import { brookX, brookY } from './outerTerrain';
import { addWaterWheel } from './waterWheel';
import { addWindmill, WINDMILL } from './windmill';

// Hull, fittings and emissive glass in the same batch.
function addBoat(root: T.Group) {
  const b = new Cutouts();
  const deck = [[0,2.01],[-.50,1.08],[-.63,-.43],[-.47,-1.62],[.47,-1.62],[.63,-.43],[.50,1.08]];
  const hull = (bottom: number, top: number, inset: number) => {
    const positions = deck.flatMap(([x,z])=>[x*inset,bottom,z*.79,x,top,z]);
    const indices:number[]=[];
    for (let i=0;i<deck.length;i++) {
      const a=i*2, j=((i+1)%deck.length)*2;
      indices.push(a,a+1,j,j,a+1,j+1);
      if (i>=2) indices.push(1,2*i+1,2*i-1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setIndex(indices); g.computeVertexNormals(); return g;
  };
  b.add(hull(-.24,.19,.64),0x6a2e20,0,0,0);
  b.add(hull(.17,.24,1),0xbc7843,0,0,0);
  for (const z of [-1.12,-.51,.10,.71]) b.add(box(.94,.07,.29),0x6e462e,0,.255,z);
  b.add(box(.18,.047,1.09).rotateY(-.21),0xd6ac6f,.19,.31,-.42);
  for (const y of [.293,.558]) b.add(box(.31,.045,.30),0x55382a,0,y,1.12);
  for (const x of [-.118,.118]) for (const z of [1.01,1.23]) b.add(box(.032,.25,.032),0x55382a,x,.426,z);
  // Distinct green channel ratio marks the amber glass (not the dark wood).
  b.add(box(.223,.227,.221),0xffda49,0,.425,1.12);
  const boat=b.finish(root); boat.name='ambient-brook-boat';
  return boat;
}

const endA=BROOK.fromZ+5, endB=BROOK.toZ-5;
const travel=41, turn=2.7;
export function moveBoat(boat: T.Object3D, t: number) {
  const phase=T.MathUtils.euclideanModulo(t+12,2*(travel+turn));
  const reverse=phase>=travel+turn;
  const leg=phase%(travel+turn), u=Math.min(1,leg/travel);
  // Quadratic ease near the endpoints, constant cruise on most of the brook.
  const ease=(v:number)=>v<.05?v*v/.10:v>.95?.95-(1-v)**2/.10:v-.025;
  const z=T.MathUtils.lerp(reverse?endB:endA,reverse?endA:endB,ease(u)/.95);
  const turning=T.MathUtils.smoothstep(leg,travel,travel+turn);
  const side=Math.cos(Math.PI*turning)*(reverse?1:-1);
  const heading=Math.atan2(brookX(z+.2)-brookX(z-.2),.4);
  boat.position.set(brookX(z)+side*.49,brookY(z)+.017*Math.sin(t*2.7),z);
  const slope=Math.atan2(brookY(z+1.6)-brookY(z-1.6),3.2);
  const pitch=side*slope*Math.cos(heading)+.018*Math.sin(t*1.41);
  boat.rotation.set(pitch,heading+Math.PI*(Number(reverse)+turning),.035*Math.sin(t*1.9),'YXZ');
}

export function buildAmbientMotion(root: T.Group, height: (x:number,z:number)=>number) {
  const mill=HAMLETS.find(h=>h.style==='mill')!;
  const sources=new T.Group();
  sources.name='ambient-motion-sources'; sources.visible=false;
  root.add(sources);
  const wheel=addWaterWheel(sources,mill.z);
  const ground=height(WINDMILL.x,WINDMILL.z);
  const wind=addWindmill(sources,ground);
  const boat=addBoat(sources);
  const parts=sources.children as T.Mesh<T.BufferGeometry>[];
  const geo=mergeGeometries(parts.map(o=>o.geometry))!;
  const p=geo.attributes.position as T.BufferAttribute, n=geo.attributes.normal as T.BufferAttribute;
  p.setUsage(T.DynamicDrawUsage); n.setUsage(T.DynamicDrawUsage);
  const glow=new Float32Array(p.count), colours=boat.geometry.attributes.color;
  const boatStart=p.count-colours.count;
  for(let i=0;i<colours.count;i++) {
    glow[boatStart+i]=Number(colours.getY(i)>.60*colours.getX(i));
  }
  geo.setAttribute('lanternGlow',new T.BufferAttribute(glow,1));
  // The sources span the valley. Animated bounds stay inside the globe.
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.80});
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float lanternGlow; varying float vLanternGlow;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n vLanternGlow=lanternGlow;');
    shader.fragmentShader='varying float vLanternGlow;\n'+shader.fragmentShader
      .replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.9,.86,.20)*vLanternGlow;');
  };
  const batch=new T.Mesh(geo,material);
  batch.name='ambient-motion-batch'; batch.receiveShadow=true; batch.frustumCulled=false;
  root.add(batch);
  const v=new T.Vector3(), normalMatrix=new T.Matrix3();
  const update=(t:number)=>{
    wheel.rotation.x=-t*Math.PI*.5;
    wind(.31-t*Math.PI*.28);
    moveBoat(boat,t);
    let offset=0;
    for (const piece of parts) {
      piece.updateMatrix(); normalMatrix.getNormalMatrix(piece.matrix);
      const pos=piece.geometry.attributes.position, nor=piece.geometry.attributes.normal;
      for(let i=0;i<pos.count;i++) {
        v.fromBufferAttribute(pos,i).applyMatrix4(piece.matrix);
        p.setXYZ(offset+i,v.x,v.y,v.z);
        v.fromBufferAttribute(nor,i).applyMatrix3(normalMatrix);
        n.setXYZ(offset+i,v.x,v.y,v.z);
      }
      offset+=pos.count;
    }
    p.needsUpdate=n.needsUpdate=true;
  };
  update(0);
  return update;
}
