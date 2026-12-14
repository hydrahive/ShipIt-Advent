import { init as bild } from './rueckfall';
import type { Anker } from './rueckfall/buehne';
import type { szene } from './stube/szene';

export function init():void {
  if(document.getElementById('huette')) return;
  if(new URLSearchParams(location.search).get('huette')==='bild') return bild();
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
  if(!gl) return bild();
  // Auch im 3D-Modus lädt der Schnee die Ersatzanker vor der ersten SW-Übernahme.
  // Beide Formate nach clients.claim() in den Laufzeitcache aufnehmen (ohne Fotos).
  if(navigator.serviceWorker && !navigator.serviceWorker.controller) {
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      for(const format of ['hoch','quer']) {
        void fetch(`./bilder/huette/${format}/anker.json`).catch(()=>{});
      }
    },{once:true});
  }
  const raum=document.createElement('div'),schein=document.createElement('div');
  raum.id='huette'; schein.id='huette-licht';
  for(const el of [raum,schein]) el.setAttribute('aria-hidden','true');
  raum.append(canvas); document.body.prepend(raum); document.body.append(schein);
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const ruhe=()=>media.matches || document.documentElement.hasAttribute('data-ruhe');
  const steuerung=new AbortController(), signal=steuerung.signal;
  let stube:ReturnType<typeof szene>|undefined, anker:Anker|undefined;
  let klein=false, frame=0, zeit=0, letzte=0, hz=0, messStart=0, anzahl=0, basis=0, langsam=0;
  let x=0,y=0,zielX=0,zielY=0;
  const w=window as Window & {__R3__?:Record<string,unknown>};
  (w.__R3__ ??= {}).huette={anker:()=>anker, fps:()=>frame?hz:0,
    get stufe(){return klein?'klein':'voll';},
    messung:()=>({typ:'3d',anzahl,aktiv:!!frame,format:innerWidth>=innerHeight?'quer':'hoch',x,y,zeit,
      calls:stube?.info.calls, dreiecke:stube?.info.triangles})};
  function wechsel() {
    if(signal.aborted) return;
    steuerung.abort(); monitor.disconnect(); cancelAnimationFrame(frame);
    stube?.dispose(); stube=undefined; raum.remove(); schein.remove(); bild();
  }
  function zeichne() {
    if(!stube || document.hidden || gl?.isContextLost()) return;
    const f=stube.render(zeit,x,y);
    schein.style.opacity=String(.055+.2*(f-.7));
  }
  function lauf(ms:number) {
    if(!messStart){messStart=ms;basis=anzahl;}
    if(letzte) zeit+=Math.min(.08,(ms-letzte)/1000);
    letzte=ms; anzahl++;
    x+=(zielX-x)*.065; y+=(zielY-y)*.065;
    zeichne();
    if(ms-messStart>=1000){
      hz=1000*(anzahl-basis)/(ms-messStart);
      basis=anzahl; messStart=ms;
      langsam=klein && hz<24 ? langsam+1 : 0;
      if(langsam>=4) return wechsel();
    }
    frame=requestAnimationFrame(lauf);
  }
  function zustand() {
    cancelAnimationFrame(frame);frame=letzte=messStart=langsam=0;
    if(!stube || document.hidden || gl?.isContextLost()) return;
    if(ruhe()){x=y=0; zeichne();}
    else frame=requestAnimationFrame(lauf);
  }
  function layout() {
    if(!stube) return;
    klein=innerWidth<900 || innerHeight<600;
    anker=stube.layout(innerWidth,innerHeight);
    schein.style.setProperty('--quelle',anker.kamin_licht.map(v=>`${v}px`).join(' '));
    zustand();
  }
  const monitor=new MutationObserver(zustand);
  monitor.observe(document.documentElement,{attributes:true,attributeFilter:['data-ruhe']});
  window.addEventListener('pointermove',e=>{
    zielX=(.5-e.clientX/innerWidth)*10; zielY=(.5-e.clientY/innerHeight)*10;
  },{passive:true,signal});
  window.addEventListener('resize',layout,{signal});
  media.addEventListener('change',zustand,{signal});
  document.addEventListener('visibilitychange',zustand,{signal});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();zustand();},{signal});
  void import('./stube/szene').then(async ({szene})=>{
    // Vulkan kann den ersten Kontext noch vor dem Laden des Renderers verlieren.
    if(gl.isContextLost()) await new Promise<void>(ok=>canvas.addEventListener('webglcontextrestored',()=>ok(),{once:true}));
    stube=szene(canvas,gl,()=>{if(ruhe()) zeichne();});
    canvas.addEventListener('webglcontextrestored',layout,{signal});
    layout();
  }).catch(e=>{ console.warn('3D-Bühne nicht verfügbar:',e); wechsel(); });
}
