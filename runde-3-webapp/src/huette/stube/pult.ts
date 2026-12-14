import * as T from 'three';
import { Cutouts, part, seed } from './craft';
import { bevel, timberUV } from './holz';
import { platte, type Stoff } from './raum';

// Das DOM-Buch bleibt unverändert. Aus seinem Rechteck wird die Lage des Pultes
// berechnet: Fußlinie auf dem Tisch, Auflagefläche in fester Neigung nach hinten.
const NEIGUNG=Math.PI*.30, FUSS_PX=34;

export function pult(welt:T.Scene,m:Stoff,cam:T.PerspectiveCamera) {
  const wurzel=new T.Group(); wurzel.visible=false; welt.add(wurzel);
  // Warmer Reflex des Kamins auf der Lesefläche (die Feuerlichter erreichen sie sonst kaum).
  const licht=new T.PointLight(0xffa458,1.7,2.6,2); licht.position.set(-.35,.34,.52); wurzel.add(licht);
  let inhalt:T.Group|undefined, letzteBox='', kameraX=0, basisX=0;
  const strahl=new T.Raycaster(), ebene=new T.Plane(), punkt=new T.Vector3();
  const schnitt=(px:number,py:number,w:number,h:number,eb:T.Plane)=>{
    strahl.setFromCamera(new T.Vector2(px/w*2-1,1-py/h*2),cam);
    return strahl.ray.intersectPlane(eb,punkt) ? punkt.clone() : undefined;
  };
  function bauen(breite:number,laenge:number) {
    const g=new T.Group(), rnd=seed(81), holz=new Cutouts(), eisen=new Cutouts();
    const dick=.042;
    // Lokaler Raum: x rechts, y bergauf entlang der Fläche (0 = Fußlinie), z = Normale.
    for(let i=0;i<4;i++) {
      const b=breite/4;
      holz.add(timberUV(bevel(b-.004,laenge,dick,.006),'z',rnd()*5),[0xffe0bc,0xf0c49c,0xfff0d4,0xf5d0a8][i],
        -breite/2+b*(i+.5),laenge/2,-dick/2);
    }
    holz.add(bevel(breite+.026,.052,.06,.01),0xe6bd90,0,.004,.018);          // Auflageleiste
    holz.add(bevel(.062,laenge*.97,.024,.008),0x9a7050,-breite/2+.024,laenge*.51,.026);
    holz.add(bevel(.062,laenge*.97,.024,.008),0x9a7050,breite/2-.024,laenge*.51,.026);
    holz.add(bevel(breite*.98,.064,.034,.008),0x8e6446,0,laenge-.04,-.036);   // Rückriegel
    for(const s of [-1,1]) eisen.add(cylinder3(.011,.052),0x4d3e32,s*(breite/2-.1),.005,.049);
    const hell=m.holz.clone(); hell.emissive=new T.Color(0x2c1608); hell.emissiveIntensity=.8;
    const brett=holz.finish(g,hell); brett.castShadow=brett.receiveShadow=true;
    eisen.finish(g,new T.MeshStandardMaterial({vertexColors:true,metalness:.35,roughness:.82})).castShadow=true;
    // Weicher Kontaktschatten des Buchs auf der Fläche: dunkel entlang der Buchkante.
    const schatten=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{abmessung:{value:new T.Vector2(breite,laenge)}},
      vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 p;uniform vec2 abmessung;void main(){
        vec2 m=p*abmessung;
        vec2 innen=vec2(0.03*abmessung.x+.03,.073);
        vec2 d=max(max(innen-m,m-(abmessung-vec2(innen.x,.062))),vec2(0.));
        float a=.64*exp(-length(d)*29.)*step(.001,length(d)+.02);
        gl_FragColor=vec4(.02,.008,.003,a);
      }`});
    const streifen=part(g,new T.PlaneGeometry(breite*.98,laenge*.99),schatten,0,laenge/2,.0018);
    streifen.renderOrder=3;
    // Fußschatten auf dem Tisch, unabhängig von Schattenkarten auf kleinen Geräten.
    return g;
  }
  function cylinder3(r:number,h:number){ return new T.CylinderGeometry(r,r,h,10).rotateX(Math.PI/2); }
  const tischboden=part(welt,new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(.015,.006,.002,.74*(1.-smoothstep(.45,1.,length(p*vec2(.82,1.)))));}'}),0,platte+.003,0);
  tischboden.visible=false; tischboden.renderOrder=2;
  function messen(w:number,h:number,erzwingen=false) {
    const buch=document.querySelector<HTMLElement>('.buch');
    const flaeche=document.querySelector<HTMLElement>('.buch-buehne');
    const r=flaeche?.getBoundingClientRect();
    const sichtbar=!!(buch && r && r.width>40 && !buch.classList.contains('nah') && !buch.classList.contains('geschlossen') && r.width<w*.96);
    const schluessel=sichtbar ? [r.left,r.top,r.right,r.bottom,w,h,cam.aspect].map(v=>Math.round(v)).join() : '';
    if(!erzwingen && schluessel===letzteBox) return;
    letzteBox=schluessel;
    wurzel.visible=tischboden.visible=sichtbar;
    if(!sichtbar||!r) return;
    tischboden.visible=w>=h;
    cam.updateMatrixWorld();
    // Die Knöpfe unter dem Buch hängen an der Leiste; die Fußlinie liegt unter ihnen.
    const fussBox=document.querySelector<HTMLElement>('.buch-fuss')?.getBoundingClientRect();
    const unten=Math.min(h-6,Math.max(r.bottom+FUSS_PX,(fussBox?.bottom??0)+9)), rand=r.width*(w<h?.045:.03);
    const fuss=new T.Plane(new T.Vector3(0,1,0),-(platte+.004));
    const fl=schnitt(r.left-rand,unten,w,h,fuss), fr=schnitt(r.right+rand,unten,w,h,fuss);
    if(!fl||!fr) { wurzel.visible=tischboden.visible=false; return; }
    const s0=new T.Vector3(0,Math.sin(NEIGUNG),-Math.cos(NEIGUNG)), n0=new T.Vector3(0,Math.cos(NEIGUNG),Math.sin(NEIGUNG));
    const mitteFuss=fl.clone().lerp(fr,.5);
    ebene.setFromNormalAndCoplanarPoint(n0,mitteFuss);
    const ol=schnitt(r.left-rand,(w<h?r.bottom-r.height*.035:r.top-r.height*.045),w,h,ebene), or=schnitt(r.right+rand,(w<h?r.bottom-r.height*.035:r.top-r.height*.045),w,h,ebene);
    if(!ol||!or) { wurzel.visible=tischboden.visible=false; return; }
    const laenge=Math.max(.2,(ol.clone().add(or).multiplyScalar(.5).sub(mitteFuss)).dot(s0));
    const breite=fr.x-fl.x;
    inhalt?.removeFromParent();
    inhalt=bauen(breite,laenge);
    wurzel.add(inhalt);
    const x=new T.Vector3(1,0,0), basis=new T.Matrix4().makeBasis(x,s0,n0);
    wurzel.quaternion.setFromRotationMatrix(basis);
    wurzel.position.copy(mitteFuss);
    kameraX=cam.position.x; basisX=wurzel.position.x;
    tischboden.position.set(mitteFuss.x+.03,platte+.003,mitteFuss.z-laenge*Math.cos(NEIGUNG)*.4);
    tischboden.scale.set(breite*1.2,1,laenge*Math.cos(NEIGUNG)*1.15+.2);
    wurzel.updateMatrixWorld(true);
    // Unterkante der Auflageleiste für das CSS (Pixel von oben).
    const unterkante=new T.Vector3(0,0,.02).applyMatrix4(wurzel.matrixWorld).project(cam);
    document.documentElement.style.setProperty('--pult-unten',`${((1-unterkante.y)*h/2).toFixed(1)}px`);
  }
  return {
    refit(w:number,h:number){ messen(w,h,true); },
    pruefen(w:number,h:number){ messen(w,h); },
    folge(){ wurzel.position.x=basisX+(cam.position.x-kameraX); tischboden.position.x+=0; },
    sichtbar:()=>wurzel.visible,
  };
}
