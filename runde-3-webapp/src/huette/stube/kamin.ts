import * as T from 'three';
import { box, Cutouts, cylinder, part, seed } from './craft';
import { fireVisual } from './fire';
import { masonry } from './mauer';
import type { Stoff } from './raum';

export function partikel(root:T.Object3D,n:number,farbe:number,r:number) {
  const pos=new T.BufferAttribute(new Float32Array(n*3),3);
  const geo=new T.BufferGeometry(); geo.setAttribute('position',pos);
  const material=new T.PointsMaterial({color:farbe,size:r,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending});
  material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    diffuseColor.a*=1.-smoothstep(.06,.5,length(gl_PointCoord-.5));
    #include <opaque_fragment>`);};
  const p=new T.Points(geo,material); p.frustumCulled=false; root.add(p);
  return (t:number,klein:boolean,setze:(i:number,t:number)=>[number,number,number])=>{
    const count=klein?Math.ceil(n/2):n;
    for(let i=0;i<count;i++) pos.setXYZ(i,...setze(i,t));
    geo.setDrawRange(0,count);pos.needsUpdate=true;
  };
}
export function kamin(root:T.Group,m:Stoff) {
  const stein=new Cutouts(),holz=new Cutouts(),scheite=new Cutouts(),rnd=seed(938);
  const fuge=masonry(stein,holz,0,0);
  fuge.add(box(1.19,.33,.72),0x6c4a36,0,-.165,.2);
  fuge.add(box(.77,.71,.06),0x271c19,0,.4,-.131);
  fuge.add(box(1.13,.79,.66),0x6a4834,0,-.585,.19);
  fuge.finish(root).receiveShadow=true;
  stein.finish(root,m.stein).receiveShadow=true;
  holz.finish(root,m.holz);
  for(let i=0;i<5;i++) {
    const log=cylinder(.042,.049,.46+rnd()*.1,10).rotateZ(1.5+rnd()*.25).rotateY((i%2?1:-1)*.44);
    scheite.add(log,i<3?0x462015:0x321917,0,.153+.035*i,.12+.04*i);
  }
  for(let i=0;i<15;i++) {
    const x=(rnd()-.5)*.51;
    scheite.add(box(.045,.004,.012).rotateY(rnd()),0xc44111,x,.19+rnd()*.08,.32);
  }
  scheite.finish(root,m.holz).castShadow=true;
  // Kleine Tannengirlande am Kaminsims mit Hagebutten und Kerzen.
  const girlande=new Cutouts(),kerzen=new Cutouts();
  for(let i=0;i<165;i++) {
    const x=rnd()*1.14-.57;
    const y=.925-.036*Math.cos(x*11)+rnd()*.035;
    girlande.add(cylinder(.002,.016,.105,5).rotateZ(rnd()*3),i%2?0x40602a:0x26452c,x,y,.39);
    if(i%9===0) girlande.add(new T.IcosahedronGeometry(.017,1),0xc21513,x,y,.419);
  }
  for(const x of [-.49,-.41,.4,.49]) {
    const h=.12+rnd()*.12;
    girlande.add(cylinder(.026,.026,h),0xffca87,x,.93+h*.5,.28);
    kerzen.add(new T.SphereGeometry(.014,8,6).scale(1,2,1),0xffdf80,x,.95+h,.28);
  }
  girlande.finish(root);kerzen.finish(root,new T.MeshBasicMaterial({color:0xffe994,toneMapped:false}));
  const flamme=fireVisual(root);
  const funken=partikel(root,26,0xff9a32,.019);
  const glanz=part(root,new T.PlaneGeometry(1.18,1.04),new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(1.,.32,.04,.32*exp(-20.*dot(v,v)));}'
  }),0,.36,.33);
  return (t:number,f:number,klein:boolean)=>{
    flamme(f,t,10); glanz.scale.setScalar(.91+.14*f);
    funken(t,klein,(i,zeit)=>{
      const u=(i*.618+zeit*(.43+.08*(i%4)))%1;
      return [.18*Math.sin(i*17)+.038*Math.sin(zeit*3+i),.19+.52*u,.24+.085*Math.cos(i)];
    });
  };
}
