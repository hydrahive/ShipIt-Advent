export type Punkt = [number,number];
export type Feld = [number,number,number,number];
export interface Anker {
  feuer:Feld; kamin_licht:Punkt; ofen_glut:Feld; ofen_abzug:Punkt; fenster:Feld;
  baum:Feld; baumlichter:Punkt[]; mehl_licht:Feld;
  tisch_buch:{mitte:Punkt; breite:number; flucht_y:number};
}
export type Format = 'hoch'|'quer';
const dateien = new Set(Object.keys(import.meta.glob('/public/bilder/huette/*/{anker.json,szene.webp}', {query:'?url'})));
// Nur für Builds vor der Bildlieferung. Kein Request für fehlende Dateien.
const ersatz:Anker = {
  feuer:[.13,.22,.13,.16], kamin_licht:[.19,.33], ofen_glut:[.46,.3,.1,.06],
  ofen_abzug:[.51,.17], fenster:[.59,.08,.13,.16], baum:[.72,.05,.22,.4],
  baumlichter:[[.8,.17],[.86,.23],[.78,.31],[.88,.37]], mehl_licht:[.15,.5,.7,.38],
  tisch_buch:{mitte:[.5,.66],breite:.62,flucht_y:.32}
};
export async function lade(format:Format) {
  const pfad = `/bilder/huette/${format}/`;
  const bild = new Image();
  bild.alt = '';
  const namen = ['anker.json','szene.webp'];
  if (namen.every(name => dateien.has('/public'+pfad+name))) {
    try {
      const [json,foto] = namen.map(name=>new URL(`.${pfad}${name}`,document.baseURI).href);
      // Früher Erstaufruf: beide Dateien nach clients.claim() durch den Worker leiten,
      // auch wenn die Bilddekodierung noch nicht fertig ist.
      if (navigator.serviceWorker && !navigator.serviceWorker.controller) {
        navigator.serviceWorker.addEventListener('controllerchange',()=>{
          for (const url of [json,foto]) void fetch(url).catch(()=>{});
        },{once:true});
      }
      if (!navigator.onLine && (!('caches' in window) || !await caches.match(json) || !await caches.match(foto))) {
        return {bild:null,anker:ersatz};
      }
      bild.src = foto;
      const [anker] = await Promise.all([fetch(json).then(r=>r.json() as Promise<Anker>),bild.decode()]);
      return {bild,anker};
    } catch { /* Offline ohne Bild: warme Grundfarbe behalten. */ }
  }
  return {bild:null,anker:ersatz};
}

// Derselbe mittige Cover-Ausschnitt für Foto und Effekte. Rand für die Parallaxe.
export const rand = 6;
export function projektion(a:Anker, bild:HTMLImageElement|null, w:number, h:number):Anker {
  const iw = bild?.naturalWidth ?? w, ih = bild?.naturalHeight ?? h;
  const faktor = Math.max((w+2*rand)/iw,(h+2*rand)/ih);
  const b = iw*faktor, t = ih*faktor;
  const punkt = ([x,y]:Punkt):Punkt => [w/2+(x-.5)*b,h/2+(y-.5)*t];
  const feld = ([x,y,breite,hoehe]:Feld):Feld => [...punkt([x,y]),breite*b,hoehe*t];
  const buch = a.tisch_buch;
  const mitte = punkt(buch.mitte), breite = buch.breite*b, flucht_y = punkt([0,buch.flucht_y])[1];
  const vars = {'buch-x':mitte[0],'buch-y':mitte[1],'buch-b':breite,'flucht-y':flucht_y};
  for (const [k,v] of Object.entries(vars)) document.documentElement.style.setProperty('--'+k,`${v}px`);
  return {
    feuer:feld(a.feuer), kamin_licht:punkt(a.kamin_licht), ofen_glut:feld(a.ofen_glut),
    ofen_abzug:punkt(a.ofen_abzug), fenster:feld(a.fenster), baum:feld(a.baum),
    baumlichter:a.baumlichter.map(punkt), mehl_licht:feld(a.mehl_licht),
    tisch_buch:{mitte,breite,flucht_y}
  };
}
