import { KEYS, load, save } from '../../core/store';
import { partikel, knacken } from './effekte';

const team = [
  ['Backelf','elf',10,1], ['Backofen','ofen',65,6], ['Rentier-Lieferdienst','rentier',480,32],
  ['Lebkuchenhaus','lebkuchenhaus',3200,170], ['Plätzchenfabrik','fabrik',25000,850], ['Nikolaus-Schlitten','schlitten',150000,4500],
] as const;
const extras = [['Zimt-Turbo',35], ['Doppelblech',300], ['Sternenmehl',2500], ['Zauberzucker',12000]] as const;
const kurz = new Intl.NumberFormat('de-DE',{ notation:'compact', maximumFractionDigits:1 });
const zahl = (n:number) => kurz.format(Math.floor(n));

export function spiel(root: HTMLElement) {
  const s = load(KEYS.klicker, { vorrat:0, gesamt:0, anzahl:team.map(()=>0), gekauft:extras.map(()=>false), zeit:Date.now(), ton:true });
  const rate = () => team.reduce<number>((n,t,i)=>n+t[3]*s.anzahl[i],0);
  const hand = () => 2 ** s.gekauft.filter(Boolean).length;
  const preis = (i:number) => Math.ceil(team[i][2]*1.15**s.anzahl[i]);
  root.innerHTML = `<div class="egg-spiel">
    <section class="egg-laden"><h3>✦ Backstube ✦</h3>${team.map(([name,icon,,wert])=>`<button><img alt="" width="48" height="48" src="./bilder/deko/helfer-${icon}.webp"><span>${name}<small>+${zahl(wert)} / Sek.</small></span><b></b></button>`).join('')}</section>
    <section class="egg-mitte"><h2>Plätzchen-Klicker</h2><strong id="egg-zahl"></strong> Plätzchen <div id="egg-rate"></div>
      <button id="egg-keks" aria-label="Plätzchen backen"><img alt="" src="./bilder/deko/plaetzchen-gross.webp"></button><div role="status"></div></section>
    <section class="egg-extras"><h3>✦ Gewürzregal ✦</h3>${extras.map(([name])=>`<button>${name} · Klicks ×2<b></b></button>`).join('')}
    <button id="egg-ton"></button><p>Eine Verbeugung vor <a href="https://orteil.dashnet.org/cookieclicker/" target="_blank" rel="noopener"><em>Cookie Clicker</em></a> von Orteil (orteil.dashnet.org/cookieclicker)</p></section>
    <button id="egg-gold" aria-label="Goldenes Plätzchen" hidden><img alt="" src="./bilder/deko/goldplaetzchen.webp"></button><canvas></canvas></div>`;
  const el = (q:string) => root.querySelector<HTMLElement>(q)!;
  const laden = [...root.querySelectorAll<HTMLButtonElement>('.egg-laden button, .egg-extras button:not(#egg-ton)')];
  const status = el('[role=status]');
  const ton = el('#egg-ton');
  const keks = el('#egg-keks');
  const kruemel = partikel(root.querySelector('canvas')!, keks);
  const bonus = el('#egg-gold');
  let meldung = 0, naechstes = 0, vorbei = 0;
  function melde(text:string) {
    status.textContent = text;
    clearTimeout(meldung);
    meldung = window.setTimeout(()=>status.textContent='',4000);
  }
  function plus(n:number) {
    for (const ziel of [100,1000,10000,100000,1000000]) {
      if (s.gesamt < ziel && s.gesamt+n >= ziel) melde(`✦ ${zahl(ziel)} gebacken!`);
    }
    s.gesamt += n;
    s.vorrat += n;
  }
  function tick(offline=false) {
    const jetzt = Date.now();
    const sek = Math.max(0,(jetzt-s.zeit)/1000);
    const ertrag = rate() * (offline ? Math.min(28800,sek)/2 : sek);
    s.zeit = jetzt;
    plus(ertrag);
    if (offline && ertrag>=1) melde(`Über Nacht gebacken: +${zahl(ertrag)}`);
  }
  function zeigen() {
    el('#egg-zahl').textContent = zahl(s.vorrat);
    el('#egg-rate').textContent = `${zahl(rate())} pro Sekunde · +${hand()} je Klick`;
    ton.setAttribute('aria-pressed',String(s.ton));
    ton.textContent = `Klickton: ${s.ton?'an':'aus'}`;
    laden.forEach((b,i)=>{
      const j = i-team.length;
      const kosten = j<0 ? preis(i) : extras[j][1];
      b.disabled = s.vorrat < kosten || !!s.gekauft[j];
      b.querySelector('b')!.textContent = j<0 ? `${s.anzahl[i]}× · ${zahl(kosten)} 🍪` : s.gekauft[j] ? '✓' : `${zahl(kosten)} 🍪`;
    });
    save(KEYS.klicker,s);
  }
  laden.forEach((b,i)=>b.onclick = () => {
    tick();
    const j = i-team.length;
    const kosten = j<0 ? preis(i) : extras[j][1];
    if (s.vorrat < kosten || s.gekauft[j]) return;
    s.vorrat -= kosten;
    if (j<0) s.anzahl[i]++; else s.gekauft[j]=true;
    zeigen();
  });
  ton.onclick = () => { s.ton=!s.ton; zeigen(); };
  keks.onclick = () => {
    const n = hand();
    plus(n);
    zeigen();
    if (s.ton) knacken();
    if (!document.documentElement.hasAttribute('data-ruhe') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      keks.animate([{transform:'scale(.89,1.04)'},{transform:'scale(1)'}],180);
      kruemel(n);
    }
  };
  function warten() { naechstes = window.setTimeout(gold,60000+Math.random()*120000); }
  function gold() {
    clearTimeout(naechstes);
    clearTimeout(vorbei);
    bonus.style.left = `${5+Math.random()*65}%`;
    bonus.style.top = `${15+Math.random()*60}%`;
    bonus.hidden = false;
    vorbei = window.setTimeout(()=>bonus.hidden=true,10000);
    warten();
  }
  bonus.onclick = () => {
    bonus.hidden = true;
    const n = 100+rate()*60;
    plus(n);
    melde(`Goldenes Plätzchen! +${zahl(n)}`);
    zeigen();
  };
  warten();
  tick(true);
  zeigen();
  const uhr = setInterval(()=>{ tick(); zeigen(); },1000);
  return { gold, stop() {
    clearInterval(uhr);
    [meldung,naechstes,vorbei].forEach(id=>clearTimeout(id));
    tick(); save(KEYS.klicker,s);
  }};
}
