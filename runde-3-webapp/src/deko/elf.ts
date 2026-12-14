import { on } from '../core/events';
import { anker } from './schnee';

export function gliederpuppe(knopf:HTMLButtonElement) {
  const ebene = (name:string) => `<img alt="" class="teil-${name}" src="./bilder/figuren/elf-teil-${name}.webp">`;
  knopf.innerHTML=`<span class="puppe" aria-hidden="true">
    ${ebene('rumpf')}${ebene('arm')}${ebene('hand')}${ebene('rolle')}
    <span class="elf-kopf">${ebene('kopf')}${ebene('hut')}<i></i><i></i></span>
  </span>`;
  const puppe=knopf.querySelector<HTMLElement>('.puppe')!;
  const kopf=knopf.querySelector<HTMLElement>('.elf-kopf')!;
  const hut=knopf.querySelector<HTMLElement>('.teil-hut')!;
  let aktiv=false, raf=0, zuletzt=0, x=0, y=0, blick=0, neigung=0, geschwindigkeit=0;
  let ende=0, backzeit=0;
  function folgen(e:PointerEvent) {
    if(!aktiv) return;
    x=e.clientX/innerWidth*2-1;
    y=e.clientY/innerHeight*2-1;
  }
  addEventListener('pointermove',folgen,{passive:true});
  addEventListener('pointerdown',folgen,{passive:true});
  function geste(aktion:'winken'|'freude'|'backen') {
    if(!aktiv) return;
    puppe.dataset.aktion=aktion;
    geschwindigkeit=aktion==='freude'?105:-80;
    ende=performance.now()+(aktion==='backen'?3200:1400);
  }
  knopf.addEventListener('click',()=>geste('winken'));
  on('backkorb',()=>geste('freude'));
  on('timer:fertig',()=>geste('freude'));
  function schritt(t:number) {
    raf=requestAnimationFrame(schritt);
    if(t-zuletzt<30) return;
    const dt=Math.min(.05,(t-zuletzt)/1000);
    zuletzt=t;
    if(t>ende && puppe.dataset.aktion) delete puppe.dataset.aktion;
    if(t>backzeit && t>ende) { geste('backen'); backzeit=t+18000+Math.random()*8000; }
    const delta=(8*x-blick)*dt*7;
    blick+=delta;
    // Gedämpfte Drehfeder um die Stirn; Trägheit bei raschem Blickwechsel.
    geschwindigkeit+=( -92*neigung-7*geschwindigkeit)*dt-6*delta;
    neigung=Math.max(-7,Math.min(7,neigung+geschwindigkeit*dt));
    kopf.style.transform=`translate(${blick*.22}%,${y*.85}%) rotate(${blick}deg)`;
    hut.style.transform=`rotate(${neigung}deg)`;
    const seite=(anker()?.kamin_licht?.[0]??0)<innerWidth/2?-1:1;
    const licht=.7+.12*Math.sin(t*.009)+.08*Math.sin(t*.023);
    puppe.style.filter=`drop-shadow(${seite*1.6}px 0 1px rgba(255,182,89,${licht})) drop-shadow(0 0 3px #fff3c994)`;
  }
  return (an:boolean)=>{
    if(an===aktiv) return;
    aktiv=an;
    cancelAnimationFrame(raf);
    if(an) {
      backzeit=performance.now()+12000;
      raf=requestAnimationFrame(schritt);
    } else {
      delete puppe.dataset.aktion;
      kopf.style.transform=hut.style.transform=puppe.style.filter='';
    }
  };
}
