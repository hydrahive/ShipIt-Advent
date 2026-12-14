import * as T from 'three';
import { box, Cutouts, cylinder, part, seed } from './craft';
import { bevel,timberUV } from './holz';
import { mitte,platte,type Stoff } from './raum';
import { partikel } from './kamin';

export function tisch(root:T.Scene,m:Stoff) {
  const rnd=seed(402),holz=new Cutouts(),zeug=new Cutouts(),stahl=new Cutouts();
  for(let i=0;i<9;i++) holz.add(timberUV(bevel(4.4,.123,.234,.008),'x',rnd()*3),i%2?0xffead5:0xfff1de,0,platte-.062,mitte+(i-4)*.235);
  holz.finish(root,m.holz).receiveShadow=true;
  // Mehlinseln und Kontaktflecken auf der Tischfläche, ausschließlich im Speicher.
  const c=document.createElement('canvas'); c.width=1536; c.height=768;
  const ctx=c.getContext('2d')!;
  for(let i=0;i<90;i++) {
    const x=rnd()*c.width, y=rnd()*c.height;
    for(let j=0;j<320;j++) {
      const a=rnd()*6.28,r=rnd()**.55*84;
      ctx.fillStyle=`rgba(255,244,218,${rnd()*.85})`;
      ctx.fillRect(x+Math.cos(a)*r,y+Math.sin(a)*r*.58,1+rnd()*2,1+rnd()*2);
    }
  }
  const mehl=new T.CanvasTexture(c); mehl.colorSpace=T.SRGBColorSpace;
  const puder=part(root,new T.PlaneGeometry(4.4,2.1),new T.MeshStandardMaterial({map:mehl,transparent:true,depthWrite:false}),0,platte+.001,mitte);
  puder.rotation.x=-Math.PI/2; puder.receiveShadow=true;
  const links=new T.Group(),rechts=new T.Group(); root.add(links,rechts);
  const rolle=new Cutouts();
  rolle.add(cylinder(.073,.073,.51,32),0xf3b466,0,0,0);
  for(const s of [-1,1]) rolle.add(cylinder(.024,.024,.145,18),0x9e4f29,0,.313*s,0);
  const pin=rolle.finish(links); pin.rotation.x=1.57;pin.rotation.z=.51;pin.position.set(-.05,.076,.24);
  for(let k=0;k<2;k++) {
    const pfad=Array.from({length:10},(_,i)=>{
      const a=i*Math.PI/5,r=i%2?.054:.1;
      return new T.Vector3(Math.cos(a)*r,0,Math.sin(a)*r);
    });
    const ring=new T.TubeGeometry(new T.CatmullRomCurve3(pfad,true),50,.003,6,true);
    stahl.add(ring.scale(1,5,1),0xffead6,.18-k*.16,.018,-.22-k*.15);
  }
  stahl.finish(links,new T.MeshStandardMaterial({color:0xe9c9ae,metalness:.28,roughness:.27}));
  const schale=new T.LatheGeometry([[0,0],[.09,0],[.16,.065],[.2,.17],[.196,.18],[.18,.175],[.14,.08],[.06,.025],[0,.025]].map(([x,y])=>new T.Vector2(x,y)),48);
  zeug.add(schale,0x23624e,.04,0,0);
  zeug.add(new T.TorusGeometry(.194,.008,8,42).rotateX(1.57),0xf8dbad,.04,.171,0);
  for(let i=0;i<3;i++) zeug.add(new T.SphereGeometry(.062,16,12).scale(1,1.3,1).rotateZ(i*.7),i%2?0xffe6c6:0xdb9460,.04+.113*(i-1),.124,.047*(i%2));
  for(let i=0;i<3;i++) zeug.add(cylinder(.014,.014,.235).rotateZ(1.57).rotateY(.6+i*.13),0x943817,-.18,.02,.21+.034*i);
  for(let i=0;i<8;i++) zeug.add(cylinder(.002,.012,.046,5).rotateX(1.57).rotateY(i*.785),0x74341a,-.25+.023*Math.sin(i*.785),.015,.423+.023*Math.cos(i*.785));
  zeug.add(box(.25,.003,.17).rotateY(.24),0xffeed3,-.17,.003,-.32);
  zeug.add(bevel(.15,.06,.1,.008).rotateY(.24),0xffcf62,-.17,.034,-.32);
  zeug.finish(rechts).castShadow=true;
  const zweig=new Cutouts();
  for(let i=0;i<150;i++) zweig.add(cylinder(.001,.004,.09,4).rotateX(1.4).rotateY(i%2?.7:-.7),i%3?0x30582b:0x688244,-.06+.048*Math.sin(i*12),.018+rnd()*.035,-.48+rnd()*.32);
  zweig.finish(links);
  const staub=partikel(root,56,0xffdb94,.012);
  return {layout(hoch:boolean) {
    const s=hoch?.68:1;
    links.position.set(hoch?-.61:-1.09,platte,hoch?2.36:1.75);
    rechts.position.set(hoch?.59:1.06,platte,hoch?2.36:1.74);
    for(const g of [links,rechts]) g.scale.setScalar(s);
  },update(t:number,klein:boolean){
    staub(t,klein,(i,u)=>[Math.cos(i*3.48)+.09*Math.sin(u+i),platte+.16+.095*Math.cos(i+u*.44),mitte+.43*Math.cos(i*17+u*.31)]);
  }};
}
