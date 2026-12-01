import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BROOK, HAMLETS } from '../config/layout';
import { addPaperBoat } from './paperBoat';
import { brookX, brookY } from './outerTerrain';
import { addWaterWheel } from './waterWheel';
import { addWindmill, WINDMILL } from './windmill';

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
  const boat=addPaperBoat(sources);
  const parts=sources.children as T.Mesh<T.BufferGeometry>[];
  const geo=mergeGeometries(parts.map(o=>o.geometry))!;
  const p=geo.attributes.position as T.BufferAttribute, n=geo.attributes.normal as T.BufferAttribute;
  p.setUsage(T.DynamicDrawUsage); n.setUsage(T.DynamicDrawUsage);
  const restPaper = new Float32Array(p.count * 3);
  const boatPoints = boat.geometry.attributes.position;
  const boatStart = p.count - boatPoints.count;
  for (let i=0;i<boatPoints.count;i++) {
    // Store local coordinates once, so the fibres move with the paper.
    restPaper.set([boatPoints.getX(i),boatPoints.getY(i),boatPoints.getZ(i)],(boatStart+i)*3);
  }
  const paper = new Float32Array(p.count);
  paper.fill(1,boatStart);
  geo.setAttribute('paper',new T.BufferAttribute(paper,1));
  geo.setAttribute('paperRest',new T.BufferAttribute(restPaper,3));
  // Keep the mill and boat in the same batch, including through the globe.
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.80});
  material.onBeforeCompile=shader=>{
    const varyings='varying float vPaper; varying vec3 vPaperRest;\n';
    shader.vertexShader='attribute float paper; attribute vec3 paperRest;\n'+varyings+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n vPaper=paper; vPaperRest=paperRest;');
    shader.fragmentShader=varyings+shader.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 paperQ = vPaperRest * vec3(1.,.61,1.);
        float footprint = max(length(dFdx(paperQ)),length(dFdy(paperQ)));
        float fibres = sin(dot(paperQ,vec3(205.,81.,154.)))*sin(dot(paperQ,vec3(174.,335.,-115.)));
        diffuseColor.rgb *= 1.0 + .14*vPaper*fibres*(1.-smoothstep(.007,.030,footprint));
      `)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        // A little transmitted light in the thin paper without a transparent pass.
        totalEmissiveRadiance += diffuseColor.rgb * (.048*vPaper);
      `);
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
