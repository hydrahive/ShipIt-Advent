import { atmosphaere, kontakte } from './atmosphaere';
import * as T from 'three';
import { anker,kamera,materialien,raum } from './raum';
import { kamin,partikel } from './kamin';
import { ofen } from './ofen';
import { baum } from './baum';
import { tisch } from './tisch';
import { pult } from './pult';

export function szene(canvas:HTMLCanvasElement,gl:WebGL2RenderingContext,neu:()=>void) {
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:false,antialias:true});
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.24;
  renderer.shadowMap.type=T.PCFShadowMap;
  const welt=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.04,24);
  welt.background=new T.Color(0x301c18);
  const m=materialien(neu), fenster=raum(welt,m);
  const k=new T.Group(),o=new T.Group(),baumgruppe=new T.Group();
  welt.add(k,o,baumgruppe);
  const flamme=kamin(k,m), glut=ofen(o,m), tanne=baum(baumgruppe), brett=tisch(welt,m), buchpult=pult(welt,m,cam);
  kontakte(welt,k,o,baumgruppe);
  const post=atmosphaere(renderer);
  const schnee=partikel(fenster,110,0xf5fbff,.028), flocken=fenster.children[fenster.children.length-1];
  const feuer=new T.PointLight(0xff943b,3,5,2);
  feuer.position.set(0,.425,.287); k.add(feuer);
  feuer.shadow.mapSize.set(384,384); feuer.shadow.camera.near=.04; feuer.shadow.camera.far=1.6;
  feuer.shadow.normalBias=.006; feuer.shadow.bias=-.001;
  feuer.shadow.autoUpdate=false;
  // Reflexion von der hellen Feuerstelle auf Sims und Steinen.
  const saum=new T.PointLight(0xff9d50,1,2.85,2);
  saum.position.set(0,.52,.79);k.add(saum);
  const ofenlicht=new T.PointLight(0xff661e,1,2.4,2);
  ofenlicht.position.set(0,.96,.26);o.add(ofenlicht);
  const kerzen=new T.PointLight(0xffbb60,2,2.9);kerzen.position.set(-.19,1.3,.74);baumgruppe.add(kerzen);
  const mond=new T.PointLight(0xa7c9ff,3.8,4.9);mond.position.set(0,.04,.47);fenster.add(mond);
  const reflex=new T.PointLight(0xff9b43,8,5.6);reflex.position.set(-1.36,1.48,1.23);
  welt.add(reflex,new T.HemisphereLight(0xffebce,0xbd7755,.46));
  let klein=false, breite=1, hoehe=1, pultTakt=0;
  function layout(b:number,h:number) {
    const hoch=b<h;
    klein=b<900 || h<600;
    renderer.setPixelRatio(klein?.85:Math.min(1,1600/b));
    renderer.setSize(b,h,false);
    post.layout();
    renderer.shadowMap.enabled=feuer.castShadow=!klein;
    feuer.shadow.needsUpdate=true;
    kamera(cam,b,h);
    const s=hoch?.66:Math.min(1,b/h/1.53);
    const abstand=hoch?1.06:2.08*s;
    k.position.set(-abstand,hoch?1.09:.56,-.76); k.rotation.y=.27;
    k.scale.setScalar(hoch?1.12:1.55*s);
    o.position.set(hoch?-.17:-.5,hoch?.55:.04,-.42);o.scale.setScalar(hoch?.68:1);
    fenster.position.set(hoch?.47:.74,hoch?1.83:1.82,-1.205);fenster.scale.setScalar(hoch?.56:1);
    baumgruppe.position.set(abstand,hoch?.72:0,-.19);baumgruppe.scale.setScalar(hoch?.68:1.1*s);
    reflex.position.set(hoch?-.84:-1.36,hoch?1.7:1.48,hoch?1.63:1.23);
    brett.layout(hoch);
    welt.updateMatrixWorld();
    breite=b; hoehe=h; buchpult.refit(b,h);
    return anker(cam,b,h,k,o,baumgruppe,fenster,tanne.punkte);
  }
  function render(t:number,x:number,y:number) {
    const f=.95+.118*Math.sin(7.7*t)+.07*Math.sin(11.9*t)+.038*Math.cos(t*22);
    const g=.84+.26*Math.sin(t*3.1)+.14*Math.sin(t*8.3);
    saum.intensity=1.5*f;
    feuer.intensity=2.76*f; reflex.intensity=5.1*f; ofenlicht.intensity=.38*g;
    kerzen.intensity=2.65+.23*Math.cos(4.4*t);
    flamme(t,f,klein); glut(t,g,klein); tanne.update(t); brett.update(t,klein);
    flocken.visible=!document.documentElement.hasAttribute('data-schnee-aus');
    if(flocken.visible) schnee(t,klein,(i,u)=>[.99*((i*.618+u*.026)%1-.5)+.026*Math.cos(i+u),.56-1.11*((i*.328+u*(.13+.018*(i%6)))%1),.023]);
    cam.position.x=-x*.0026; cam.rotation.y=y*.00029;
    if(++pultTakt%15===0) buchpult.pruefen(breite,hoehe);
    cam.updateMatrixWorld();
    buchpult.folge();
    post.render(welt,cam);
    return f;
  }
  function dispose() {
    welt.traverse(obj=>{
      if(obj instanceof T.Mesh || obj instanceof T.Points) {
        obj.geometry.dispose();obj.material.dispose();
        if(obj instanceof T.InstancedMesh) obj.dispose();
      }
    });
    for(const material of Object.values(m)) material.map?.dispose();
    m.holz.normalMap?.dispose(); feuer.shadow.dispose(); post.dispose(); renderer.dispose();
  }
  return {layout,render,dispose,info:renderer.info.render};
}
