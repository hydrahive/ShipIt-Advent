import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { cylinder } from '../craft';

export const bevel = (w:number,h:number,d:number,r=.014) => new RoundedBoxGeometry(w,h,d,1,r);

/** Grain follows the length axis; the seed exposes a different piece of the board. */
export function timberUV(g:T.BufferGeometry,along:'x'|'z', offset:number) {
  const { position:p, uv, normal:n }=g.attributes;
  for(let i=0;i<uv.count;i++) {
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i), across=along==='x'?z:x;
    uv.setXY(i,offset+(along==='x'?x:z)*.57,offset*.62+(Math.abs(n.getY(i))>.55?across:y)*1.94);
  }
  return g;
}

export function beamEnds(g:T.BufferGeometry,r:number) {
  const p=g.attributes.position, uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++) uv.setXY(i,.50+p.getX(i)/r*.46,.50+p.getZ(i)/r*.46);
  return g;
}
export function rings(r:number) { return beamEnds(cylinder(r,r,.012,16),r); }
