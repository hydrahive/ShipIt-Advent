import * as T from 'three';
import { box, Cutouts, seed } from '../craft';

// Rough broken faces are genuinely beveled; mortar is recessed behind the stonework.
export function masonry(stone: Cutouts, timber: Cutouts, x: number, z: number) {
  const rng=seed(823), grout=new Cutouts();
  const rock=(px:number,y:number,pz:number,w:number,h:number,d:number,soot:number)=>{
    const outline=new T.Shape();
    const points=[[-.42,-.50],[.35,-.50],[.49,-.28],[.48,.29],[.29,.49],[-.34,.49],[-.49,.28],[-.49,-.27]];
    points.forEach(([a,b],i)=>{const xx=w*(a+(rng()-.5)*.10), yy=h*(b+(rng()-.5)*.13);if(i)outline.lineTo(xx,yy);else outline.moveTo(xx,yy);});
    outline.closePath();
    const g=new T.ExtrudeGeometry(outline,{depth:d,bevelEnabled:true,bevelSize:.006,bevelThickness:.008,bevelSegments:1,steps:1});
    const uv=g.attributes.uv, pos=g.attributes.position, u0=rng(),v0=rng();
    for(let i=0;i<uv.count;i++) uv.setXY(i,u0+(pos.getX(i)+.38*pos.getZ(i))*2.2,v0+pos.getY(i)*2.1);
    const color=new T.Color().setRGB(.72+rng()*.24,.67+rng()*.21,.61+rng()*.19).multiplyScalar(1-soot*.57);
    stone.add(g,color.getHex(),px,y,pz);
  };
  const row=(a:number,b:number,y:number,h:number,depth:number,soot=0)=>{
    let at=a;
    while(at<b-.014){let w=Math.min(b-at,.12+rng()*.25);if(b-at-w<.095)w=b-at;
      rock(at+w*.5,y+(rng()-.5)*.026,z+(rng()-.5)*.033,w-.017,h*(.78+rng()*.21),depth,soot);at+=w;}
  };
  for(const s of [-1,1]) grout.add(box(.25,.68,.39),0x413731,x+s*.47,.40,z+.017);
  grout.add(box(1.19,.18,.38),0x423734,x,.75,z+.018);
  grout.add(box(.88,1.58,.15),0x50443a,x,1.59,z-.05);
  grout.add(box(1.22,.105,.76),0x5b4b42,x,.054,z+.25);
  for(let i=0;i<6;i++){
    const y=.16+i*.106;
    row(x-.59,x-.35,y,.105,.28,.09);row(x+.35,x+.59,y,.105,.28,.12);
    for(const s of [-1,1]) {
      const brick=box(.055,.078,.33);stone.add(brick, i>2?0x56443a:0xaa8268,x+s*.342,y,z-.11);
    }
  }
  row(x-.59,x+.59,.748,.153,.29,.43);
  for(let y=.97;y<2.39;){const h=.098+rng()*.084;const w=.47-(y-.96)*.083;row(x-w,x+w,y,h,.105,y<1.17?.20:0);y+=h+.014;}
  for(let i=0;i<5;i++) rock(x-.47+i*.235,.108,z+.25,.223,.060,.254,.19);
  timber.add(box(1.27,.14,.40),0x9b6946,x,.861,z+.166);
  return grout;
}
