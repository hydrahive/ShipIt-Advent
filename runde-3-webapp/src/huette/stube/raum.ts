import * as T from 'three';
import { box,Cutouts,part,seed } from './craft';
import { bevel,timberUV } from './holz';
import type { Anker, Punkt, Feld } from '../rueckfall/buehne';

export function materialien(neu:()=>void) {

  function map(name:string, normal=false) {
    const tex=new T.Texture();
    const url=new URL(`./textures/huette/${name}.webp`,document.baseURI);
    // Der Worker hält die Texturen im Shell-Cache, beantwortet aber nur /bilder und /assets.
    void (async()=>{
      const treffer='caches' in window ? await caches.match(url) : undefined;
      if(!treffer && !navigator.onLine) return;
      const img=new Image();
      const objekt=treffer ? URL.createObjectURL(await treffer.blob()) : null;
      try {
        img.src=objekt ?? url.href;
        await img.decode();
        tex.image=img; tex.needsUpdate=true; neu();
      } finally { if(objekt) URL.revokeObjectURL(objekt); }
    })().catch(()=>{});
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.anisotropy=4;
    if(!normal) tex.colorSpace=T.SRGBColorSpace;
    return tex;
  }
  const holz=new T.MeshStandardMaterial({map:map('walnut-albedo'),normalMap:map('eiche-normal',true),
    normalScale:new T.Vector2(.29,.29),vertexColors:true,roughness:.78});
  const stein=new T.MeshStandardMaterial({map:map('stein-albedo'),bumpScale:.0018,vertexColors:true,roughness:.94});
  stein.bumpMap=stein.map;
  const nacht=new T.MeshBasicMaterial({map:map('window-winter'),color:0x9abbee,toneMapped:false});
  return {holz,stein,nacht};
}
export type Stoff = ReturnType<typeof materialien>;
export const platte=.8, mitte=2.06;
export function raum(root:T.Scene, m:Stoff) {
  const rnd=seed(301), wand=new Cutouts();
  const balken=(x:number,y:number,z:number,b:number,h:number,t:number,farbe=0xeecf9e)=>{
    wand.add(timberUV(bevel(b,h,t,.018),t>b?'z':'x',rnd()*7),farbe,x,y,z);
  };
  const farben=[0xedc89c,0xc59874,0xffddb5,0xd7ae8f,0xe5b286,0xb58d71];
  const ton=()=>farben[Math.floor(rnd()*farben.length)];
  let unten=-.12;
  // Zurückliegende dunkle Bohlen schließen die ungleichen Fugen.
  wand.add(box(8,3.8,.08),0x402a1d,0,1.66,-1.54);
  for(let i=0;i<17;i++) {
    const h=.19+.051*rnd(), y=unten+h/2;
    balken(0,y,-1.37+rnd()*.012,8,h-.005,.21+.028*rnd(),ton());
    for(const s of [-1,1]) {
      balken(3.55*s,y,1,.2,h-.004,5,ton());
      if(!i) balken(3.7*s,1.66,1,.09,3.8,5,0x382519);
    }
    unten+=h;
    balken(0,-.08,i*.31-1.18,7.2,.15,.307);
    balken(0,3.06,i*.31-1.18,7.2,.15,.307);
  }
  for(const x of [-3.35,-1.26,.33,1.35,3.35]) {
    balken(x,1.5,-1.16,.16,3,.18,0xb9987c);
    balken(x,2.88,1,.17,.23,5);
  }
  balken(0,2.61,-1.12,7,.21,.23);
  wand.finish(root,m.holz).receiveShadow=true;
  const fenster=new T.Group(); root.add(fenster);
  part(fenster,new T.PlaneGeometry(1.05,1.16),m.nacht);
  const rahmen=new Cutouts();
  for(const s of [-1,0,1]) {
    rahmen.add(box(s?.09:.028,1.3,.09),0xae8460,.55*s,0,.07);
    rahmen.add(box(1.16,s?.09:.033,.08),0xbb9467,0,.6*s,.065);
  }
  rahmen.add(bevel(1.31,.075,.29),0xefce9a,0,-.67,.08);
  rahmen.finish(fenster,m.holz);
  return fenster;
}

export function kamera(cam:T.PerspectiveCamera,w:number,h:number) {
  const hoch=w<h;
  cam.aspect=w/h;
  cam.fov=hoch ? 78 : Math.max(41,Math.min(64,2*Math.atan(.63/cam.aspect)*180/Math.PI));
  cam.position.set(0,hoch?2.45:1.93,3.8);
  cam.rotation.x=hoch?-.65:-.325;
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
export function anker(cam:T.PerspectiveCamera,w:number,h:number,k:T.Group,o:T.Group,baum:T.Group,fenster:T.Group,kerzen:T.Vector3[]):Anker {
  function punkt(obj:T.Object3D|null,x:number,y:number,z:number):Punkt {
    const p=new T.Vector3(x,y,z);
    if(obj) obj.localToWorld(p);
    p.project(cam);
    return [(1+p.x)*w/2,(1-p.y)*h/2];
  }
  function feld(obj:T.Object3D|null,x:number,y:number,z:number,b:number,t:number):Feld {
    const [l,oben]=punkt(obj,x-b/2,y+t/2,z), [r,unten]=punkt(obj,x+b/2,y-t/2,z);
    return [l,oben,r-l,unten-oben];
  }
  const breit=w<h?1.52:1.64;
  const buch={mitte:punkt(null,0,platte,mitte),breite:punkt(null,breit/2,platte,mitte)[0]*2-w,
    flucht_y:punkt(null,0,platte,-1000)[1]};
  const vars={'buch-x':buch.mitte[0],'buch-y':buch.mitte[1],'buch-b':buch.breite,'flucht-y':buch.flucht_y};
  for(const [key,value] of Object.entries(vars)) document.documentElement.style.setProperty('--'+key,`${value}px`);
  return {tisch_buch:buch,feuer:feld(k,0,.42,.27,.62,.56),kamin_licht:punkt(k,0,.4,.35),
    ofen_glut:feld(o,0,.94,.06,.65,.34),ofen_abzug:punkt(o,0,1.7,0),fenster:feld(fenster,0,0,0,1.05,1.16),
    baum:feld(baum,0,1.12,0,1.44,2.24),baumlichter:kerzen.map(p=>punkt(baum,p.x,p.y,p.z)),
    mehl_licht:feld(null,0,platte+.16,mitte,1,.3)};
}
