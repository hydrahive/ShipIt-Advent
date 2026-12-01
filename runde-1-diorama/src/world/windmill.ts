import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { box, Cutouts, cylinder, part } from './craft';

export const WINDMILL = { x: 54, z: -77, clearing: 12, yaw: .22 } as const;

export function addWindmill(root: T.Group, ground: number) {
  const tower = new Cutouts(), sails = new Cutouts(), scratch = new T.Group();
  tower.add(cylinder(1.82,2.77,9.3,12),0xa4a09a,0,3.98,0);
  for (const y of [.5,2.2,6.6,8.48]) {
    const r=T.MathUtils.lerp(2.77,1.82,(y+.67)/9.3);
    tower.add(cylinder(r+.075,r+.075,.12,12),0x726d65,0,y,0);
  }
  tower.add(cylinder(.14,2.24,2.9,12),0x48586a,0,9.95,0);
  tower.add(cylinder(.06,.68,.80,12),0xd8e4ed,0,11.20,0);
  tower.add(box(1.01,2.08,.24),0x6a4839,0,1.03,2.55);
  tower.add(box(.66,.79,.18),0xb5865b,-.91,4.76,2.08);
  tower.add(cylinder(.22,.24,1.08,10).rotateX(Math.PI/2),0x76513e,0,7.77,2.28);
  for(let i=0;i<4;i++) {
    const a=i*Math.PI/2;
    const blade=(w:number,h:number,d:number,color:number,x:number,y:number,z:number)=>
      sails.add(box(w,h,d).translate(x,y,z).rotateZ(a),color,0,0,0);
    blade(.22,5.25,.25,0x77523e,0,2.55,0);
    blade(.11,3.52,.12,0x956b4c,-1.18,3.49,.02);
    blade(.92,3.20,.10,0xd5c8ac,-.60,3.57,-.05);
    for (let j=0;j<7;j++) blade(1.28,.092,.13,0x8d664e,-.57,2.04+.524*j,.04);
  }
  sails.add(cylinder(.38,.47,.30,10).rotateX(Math.PI/2),0x796457,0,0,.15);
  const fixed=tower.finish(scratch), rotating=sails.finish(scratch);
  const geo=mergeGeometries([fixed.geometry,rotating.geometry])!;
  const start = fixed.geometry.attributes.position.count;
  const p = geo.attributes.position as T.BufferAttribute, n = geo.attributes.normal as T.BufferAttribute;
  const p0=rotating.geometry.attributes.position.array.slice(), n0=rotating.geometry.attributes.normal.array.slice();
  fixed.geometry.dispose(); rotating.geometry.dispose(); rotating.material.dispose();
  p.setUsage(T.DynamicDrawUsage); n.setUsage(T.DynamicDrawUsage);
  // Conservative bounds cover every rotor angle, not just its build pose.
  geo.boundingSphere = new T.Sphere(new T.Vector3(0,6,0),9);
  const mill=part(root,geo,fixed.material,WINDMILL.x,ground,WINDMILL.z);
  mill.name='ambient-windmill'; mill.rotation.y=WINDMILL.yaw; mill.receiveShadow=true;
  return (angle:number)=>{
    const c=Math.cos(angle), s=Math.sin(angle);
    for (let i=0;i<p0.length;i+=3) {
      p.setXYZ(start+i/3,p0[i]*c-p0[i+1]*s,7.77+p0[i]*s+p0[i+1]*c,2.76+p0[i+2]);
      n.setXYZ(start+i/3,n0[i]*c-n0[i+1]*s,n0[i]*s+n0[i+1]*c,n0[i+2]);
    }
    p.clearUpdateRanges(); n.clearUpdateRanges();
    p.addUpdateRange(start*3,p0.length); n.addUpdateRange(start*3,n0.length);
    p.needsUpdate=n.needsUpdate=true;
  };
}
