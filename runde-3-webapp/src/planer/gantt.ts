import { rezepte } from './korb';
import { uhr, type Eintrag } from './plan';

// Alle Spuren benutzen dieselbe Minutenachse, auch nach Mitternacht.
export function gantt(liste: Eintrag[], farben: Map<string,string>, oefen: number) {
  const start = liste[0].start;
  const dauer = Math.max(...liste.map(e => e.ende)) - start;
  const breite = Math.max(300, Math.min(12000, dauer * 1.75));
  const schritt = [5,10,15,30,60,120,240,480,720,1440].find(n => n*breite/dauer >= 50) ?? 1440;
  const prozent = (min:number) => `${min/dauer*100}%`;
  const feld = document.createElement('div');
  feld.className = 'pl-gantt';
  feld.setAttribute('role','region');
  feld.setAttribute('aria-label','Zeitleiste nach Rezept und Ofen, horizontal scrollbar');
  feld.tabIndex = 0;
  feld.onpointerdown = e => e.stopPropagation();
  const raster = document.createElement('div');
  raster.style.setProperty('--breite', `${breite}px`);
  raster.style.setProperty('--takt', prozent(schritt));
  feld.append(raster);

  function spur(name:string, klasse:string, farbe?:string) {
    const links = document.createElement('b');
    links.textContent = links.title = name;
    if (farbe) links.style.setProperty('--spur',farbe);
    const band = document.createElement('div');
    band.className = klasse;
    if (farbe) band.style.setProperty('--spur',farbe);
    raster.append(links, band);
    return band;
  }
  const achse = spur('Zeit ↔','pl-achse');
  for (let min=0; min<dauer && (dauer-min)*breite/dauer>=82; min+=schritt) {
    const marke = document.createElement('time');
    marke.style.left = prozent(min);
    marke.textContent = uhr(start+min);
    achse.append(marke);
  }
  const ziel = document.createElement('time');
  ziel.style.right = '2px';
  ziel.textContent = uhr(start+dauer);
  achse.append(ziel);
  function balken(band:HTMLElement, e:Eintrag) {
    const b = document.createElement('span');
    b.dataset.art = e.art;
    b.style.left = prozent(e.start-start);
    b.style.width = prozent(e.ende-e.start);
    b.title = `${uhr(e.start)}–${uhr(e.ende)} · ${rezepte.get(e.rezeptId)!.titel}: ${e.name}`;
    if (e.art === 'backen' && !band.dataset.ofen) b.textContent = '🔥';
    band.append(b);
  }
  for (const [id, farbe] of farben) {
    const band = spur(rezepte.get(id)!.titel,'pl-rezeptspur',farbe);
    for (const e of liste) if (e.rezeptId===id && e.art!=='heizen') balken(band,e);
  }
  for (let i=1; i<=oefen; i++) {
    const band = spur(`Ofen ${i}`,'pl-ofenspur');
    band.dataset.ofen = String(i);
    // Temperatur einmal pro zusammenhängender Belegung, Bleche bleiben einzeln sichtbar.
    let block: {grad?:number; start:number; ende:number; label:HTMLElement} | undefined;
    for (const e of liste.filter(e => e.ofen===i)) {
      balken(band,e);
      if (!block || block.grad!==e.grad || block.ende!==e.start) {
        const label = document.createElement('strong');
        label.textContent = `${e.grad}°`;
        label.style.left = prozent(e.start-start);
        band.append(label);
        block = {grad:e.grad, start:e.start, ende:e.ende, label};
      }
      block.ende = e.ende;
      block.label.style.width = prozent(e.ende-block.start);
    }
  }
  return feld;
}
