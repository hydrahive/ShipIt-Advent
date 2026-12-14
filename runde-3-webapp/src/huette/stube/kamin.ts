import { brennholz } from './scheite';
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
  const stein=new Cutouts(),holz=new Cutouts(),rnd=seed(938);
  const fuge=masonry(stein,holz,0,0);
  fuge.add(box(1.19,.33,.72),0x6c4a36,0,-.165,.2);
  fuge.add(box(.77,.71,.06),0x271c19,0,.4,-.131);
  fuge.add(box(1.13,.79,.66),0x6a4834,0,-.585,.19);
  fuge.finish(root).receiveShadow=true;
  const bruchstein=stein.finish(root,m.stein);
  bruchstein.castShadow=bruchstein.receiveShadow=true;
  holz.finish(root,m.holz);
  brennholz(root);
  // Kleine Tannengirlande am Kaminsims mit Hagebutten und Kerzen.
  const girlande=new Cutouts(),kerzen=new Cutouts();
  // Büschel feiner, schräg aufgefächerter Nadeln an halb verdeckten Zweigen.
  const nadeln=[0x3c5632,0x223d25,0x5d713d,0x324924];
  for(let i=0;i<74;i++) {
    const x=i*.0154-.56, y=.917-.041*Math.cos(x*11)+rnd()*.026;
    const richtung=x>0?1:-1;
    for(let j=0;j<20;j++) {
      const a=richtung*(.42+rnd()*2.2),l=.035+rnd()*.054;
      const nadel=cylinder(.0003,.0033,l,4).rotateX(rnd()*1.08).rotateZ(a);
      girlande.add(nadel,nadeln[j%4],x-.39*l*Math.sin(a),y+.39*l*Math.cos(a),.375+rnd()*.036);
    }
    if(i%11===2) for(const dx of [-.012,.003,.018]) {
      girlande.add(new T.IcosahedronGeometry(.009+rnd()*.004,1),0x70221d,x+dx,y+rnd()*.024,.431);
    }
  }
  for(const x of [-.49,-.41,.4,.49]) {
    const h=.12+rnd()*.12;
    girlande.add(cylinder(.026,.026,h),0xffca87,x,.93+h*.5,.28);
    kerzen.add(new T.SphereGeometry(.014,8,6).scale(1,2,1),0xffdf80,x,.95+h,.28);
  }
  girlande.finish(root,new T.MeshStandardMaterial({vertexColors:true,roughness:.98}));
  kerzen.finish(root,new T.MeshBasicMaterial({color:0xffe994,toneMapped:false}));
  const flamme=fireVisual(root);
  const funken=partikel(root,10,0xffad43,.011);
  const glanz=part(root,new T.PlaneGeometry(1.54,1.31),new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    uniforms:{zeit:{value:0}},
    fragmentShader:`varying vec2 v;uniform float zeit;void main(){
      vec2 p=v+vec2(.024*sin(zeit+v.y*11.),0.);
      float dunst=exp(-16.*dot(p,p))*(1.-smoothstep(.32,.5,length(v)));
      gl_FragColor=vec4(1.,.34,.065,.16*dunst*(.9+.1*sin(zeit*2.+v.x*19.)));
    }`
  }),0,.41,.49);
  return (t:number,f:number,klein:boolean)=>{
    (glanz.material as T.ShaderMaterial).uniforms.zeit.value=t;
    flamme(.89+.11*f,t,10); glanz.scale.setScalar(.91+.14*f);
    funken(t,klein,(i,zeit)=>{
      const u=(i*.618+zeit*(.43+.08*(i%4)))%1;
      return [.13*Math.sin(i*17)+.025*Math.sin(zeit*3+i),.17+.42*u,.23+.055*Math.cos(i)];
    });
  };
}
