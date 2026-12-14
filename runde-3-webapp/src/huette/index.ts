import { lade, projektion, rand, type Anker, type Format } from './buehne';
import { zeichne } from './effekte';
import { lichtzug } from './licht';
import '../styles/huette.css';

export function init():void {
  if (document.getElementById('huette')) return;
  const raum = document.createElement('div');
  raum.id = 'huette';
  raum.setAttribute('aria-hidden','true');
  const ebene = raum.appendChild(document.createElement('div'));
  ebene.style.inset = `-${rand}px`;
  const canvas = ebene.appendChild(document.createElement('canvas'));
  const schein = document.createElement('div');
  schein.id = 'huette-licht';
  schein.setAttribute('aria-hidden','true');
  document.body.prepend(raum);
  document.body.append(schein);
  const gl = canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,powerPreference:'low-power'});
  let zug:ReturnType<typeof lichtzug>|undefined;
  let quelle:Awaited<ReturnType<typeof lade>>|undefined;
  let format:Format|undefined, anker:Anker|undefined;
  let klein=false, zeit=0, frame=0, zuletzt=0, anzahl=0, hz=0, beginn=0, basis=0;
  let x=0,y=0,zielX=0,zielY=0;
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>media.matches || document.documentElement.hasAttribute('data-ruhe');
  const w = window as Window & {__R3__?:Record<string,unknown>};
  (w.__R3__ ??= {}).huette = {
    anker:()=>anker, fps:()=>frame ? hz : 0,
    get stufe(){return klein?'klein':'voll';},
    messung:()=>({anzahl,aktiv:!!frame,format,foto:!!quelle?.bild,x,y,zeit})
  };
  function malen(ruhe:boolean) {
    if (!anker || !zug) return;
    x=ruhe?0:x+(zielX-x)*.065;
    y=ruhe?0:y+(zielY-y)*.065;
    ebene.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
    const licht=zeichne(zug,anker,zeit,klein,ruhe);
    schein.style.opacity=(.09+.19*licht).toFixed(3);
  }
  function lauf(ms:number) {
    if (!beginn) { beginn=ms; basis=anzahl; }
    zeit+=zuletzt ? Math.min(ms-zuletzt,80)/1000 : 0;
    zuletzt=ms;
    anzahl++;
    malen(false);
    if (ms-beginn>=1000) {
      hz=1000*(anzahl-basis)/(ms-beginn);
      basis=anzahl; beginn=ms;
    }
    frame=requestAnimationFrame(lauf);
  }
  function zustand() {
    cancelAnimationFrame(frame);
    frame=zuletzt=beginn=0;
    if(document.hidden || !zug || !anker) return;
    if(still()) malen(true);
    else frame=requestAnimationFrame(lauf);
  }
  function layout() {
    const breite=innerWidth, hoehe=innerHeight;
    const neu=breite>=hoehe?'quer':'hoch';
    if (format!==neu) {
      format=neu;
      void lade(neu).then(bild=>{
        if(neu!==format) return;
        quelle?.bild?.remove();
        quelle=bild;
        if(bild.bild) ebene.prepend(bild.bild);
        layout();
      });
      return;
    }
    if (!quelle) return;
    anker=projektion(quelle.anker,quelle.bild,breite,hoehe);
    schein.style.setProperty('--quelle',anker.kamin_licht.map(n=>`${n}px`).join(' '));
    klein=breite<900 || hoehe<600;
    const skala=klein ? .8 : Math.max(.5,Math.min(1,1600/breite));
    const b=breite+2*rand, h=hoehe+2*rand;
    canvas.width=Math.round(b*skala);
    canvas.height=Math.round(h*skala);
    zug?.format(b,h,quelle.bild);
    zustand();
  }
  function starten() {
    if(gl && !gl.isContextLost()) zug=lichtzug(gl);
    layout();
  }
  canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); zug=undefined; zustand(); });
  canvas.addEventListener('webglcontextrestored',starten);
  window.addEventListener('pointermove',e=>{
    zielX=(.5-e.clientX/innerWidth)*10;
    zielY=(.5-e.clientY/innerHeight)*10;
  },{passive:true});
  // Der erste Aufruf kann vor der Übernahme durch den Offline-Worker liegen.
  navigator.serviceWorker?.addEventListener('controllerchange',()=>{
    if(format && quelle?.bild) void fetch(`./bilder/huette/${format}/anker.json`).catch(()=>{});
  });
  window.addEventListener('resize',layout);
  document.addEventListener('visibilitychange',zustand);
  media.addEventListener('change',zustand);
  new MutationObserver(zustand).observe(document.documentElement,{attributes:true,attributeFilter:['data-ruhe']});
  starten();
}
