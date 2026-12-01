import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as T from 'three';
import { box, Cutouts, seed } from '../craft';
import { bevel } from './propsWood';

export const lathe=(profile:number[][], segments=32)=>new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),segments);

export function steamRibbon(root:T.Group,x:number,y:number,z:number) {
  const b=new Cutouts();
  for(const a of [0,Math.PI/2]) b.add(new T.PlaneGeometry(.085,.18,4,20).translate(0,.095,0).rotateY(a),0xffffff,0,0,0);
  const t={value:0};
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t},
    vertexShader:`uniform float t; varying vec2 v; void main(){v=uv; vec3 p=position; p.x+=sin(v.y*7.-t*1.6)*.021*v.y; p.z+=cos(v.y*8.-t*1.4)*.014*v.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform float t; varying vec2 v;
      float hash(vec2 p){return fract(sin(dot(p,vec2(123.3,315.7)))*43758.54);}
      float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
      void main(){vec2 q=vec2(v.x*8.,v.y*13.-t*.94);
        float n=noise(q)*.65+noise(q*2.7-vec2(t*.31,0.))*.35;
        float x=v.x-.5-.17*sin(v.y*9.-t*1.6)-(n-.5)*v.y*.39;
        float a=exp(-x*x/(.006+.026*v.y))*smoothstep(0.,.09,v.y)*(1.-smoothstep(.30,1.,v.y));
        gl_FragColor=vec4(.71,.76,.81,a*smoothstep(.22,.85,n)*.145);}`});
  const m=b.finish(root,mat);m.name='cabin-cocoa-steam';m.position.set(x,y,z);
  return (time:number)=>{t.value=time;};
}

export function floorContact(root:T.Group,id:string,spots:readonly (readonly [number,number,number,number,number])[]) {
  const cut=new Cutouts();
  for(const [x,y,z,rx,rz] of spots)cut.add(new T.PlaneGeometry(rx*2,rz*2).rotateX(-Math.PI/2),0xffffff,x,y,z);
  cut.finish(root,new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`varying vec2 v;void main(){v=2.*uv-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;void main(){gl_FragColor=vec4(.028,.017,.013,.56*(1.-smoothstep(.11,1.,length(v))));}`})).name=id;
}

export function armchair(cloth:Cutouts,wood:Cutouts,x:number,z:number) {
  // Polster mit kontinuierlichen Radien; eigene Keder folgen den Sitzkanten.
  const pad=(w:number,h:number,d:number,r:number)=>new RoundedBoxGeometry(w,h,d,4,r);
  cloth.add(pad(.88,.25,.81,.11),0x6a3b36,x,.323,z);
  cloth.add(pad(.67,.146,.71,.069),0x8c5148,x,.477,z+.039);
  cloth.add(pad(.745,.78,.245,.11).rotateX(-.11),0x79463f,x,.84,z-.35);
  const piping=(points:number[][])=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),23,.004,5,false);
  for(const s of [-1,1]){
    cloth.add(pad(.201,.39,.33,.096).rotateY(-s*.36).rotateZ(-s*.17),0x885149,x+s*.368,1.065,z-.257);
    cloth.add(pad(.184,.172,.729,.079).rotateX(.072),0x94574e,x+s*.376,.626,z+.071);
    cloth.add(piping([[0,.01,-.28],[s*.056,.054,-.18],[s*.065,.056,.09],[s*.047,.048,.29],[0,.015,.33]]),0x623936,x+s*.376,.62,z+.079);
    for(const d of [-.30,.31]) wood.add(bevel(.067,.234,.067,.012).rotateZ(-s*.10),0x876144,x+s*.37,.12,z+d);
  }
  cloth.add(piping([[-.30,0,-.17],[-.296,0,.28],[-.245,0,.343],[0,-.008,.354],[.245,0,.343],[.296,0,.28],[.30,0,-.17]]),0x673d38,x,.471,z+.039);
  const blanket = new T.PlaneGeometry(.47,.85,36,48), p=blanket.attributes.position, uv=blanket.attributes.uv;
  for(let i=0;i<p.count;i++) {
    const u=p.getX(i),v=uv.getY(i), fold=.013*Math.sin(u*48+v*5)+.011*Math.cos(u*29-v*8);
    p.setXYZ(i,x-.11+u,.543+.66*(1-T.MathUtils.smoothstep(v,.05,.62))+fold,z-.44+v*.78+fold);
    uv.setXY(i,uv.getX(i)*1.8,v*2.6);
  }
  blanket.computeVertexNormals();cloth.add(blanket,0xc0a482,0,0,0);
}

export function books(batch:Cutouts,back:number) {
  const rng=seed(812);
  const colors=[0x65443f,0x59644e,0x87523f,0x7f6a4e,0x38545c,0x806553];
  for(let shelf=0;shelf<3;shelf++) {
    let x=-2.15;
    for(let i=0;i<8;i++){
      const w=.029+rng()*.041,h=.115+rng()*.112;if(x+w> -1.60)break;
      const turn=(rng()-.5)*.37, y=.538+shelf*.30+h/2,z=back+.21+rng()*.027;
      batch.add(bevel(w,h,.132,.003).rotateZ(turn),colors[(i+shelf*3)%colors.length],x+w/2,y,z);
      batch.add(box(w*.68,.003,.121).rotateZ(turn),0xb9a382,x+w/2,y+h*.47,z+.005);
      for(const s of [-1,1])batch.add(box(w*.75,.003,.003).rotateZ(turn),0x9b7850,x+w*.52,y+s*h*.29,z+.067);
      for(let j=0;j<3;j++) {
        const offset=(rng()-.5)*w*.73;
        batch.add(box(.003+rng()*.006,.002,.001).rotateZ(turn),0xa79472,x+w/2+offset,y+h*.06+j*.008,z+.0675);
      }
      batch.add(box(.002,h*.68,.001).rotateZ(turn),0x6a5142,x+w*.22,y,z+.067);
      x+=w+.006;
    }
    if(shelf!==1)for(let i=0;i<2;i++)batch.add(bevel(.114,.022,.119,.003).rotateY(-.13+i*.31),colors[(shelf+i)%6],-1.64,.558+shelf*.30+i*.023,back+.20);
  }
}
