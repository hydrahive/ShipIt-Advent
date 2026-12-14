import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { REZEPTE as alle, ZUTATEN, info, skaliere, format, rundeAnzeige, suche, sucheMitFiltern, erkannteFilter, normalisiere, passt,
  LAENDER, KONTINENTE, ALKOHOL_NAME, tauschTipps, ALLERGEN_NAMEN, UNVERTRAEGLICH_NAMEN, HINWEIS } from '../src/data/index.ts';

import { ORDNUNG } from '../src/data/rezepte/index.ts';
import { fach } from '../src/data/zutaten/index.ts';

const liste = readFileSync(new URL('../docs/REZEPTLISTE.md',import.meta.url),'utf8');
const soll = [];
let sparte;
for (const zeile of liste.split('\n')) {
  const kapitel = zeile.match(/^## \d+\..*\(`([a-z-]+)`\)/);
  if (kapitel) sparte = kapitel[1];
  if (!/^\| \d+ \|/.test(zeile)) continue;
  const [, , name, , land] = zeile.split('|').map(s=>s.trim());
  const id = name.replace(/ ✱$/,'');
  assert.ok(sparte && /^[a-z-]+$/.test(id) && /^[a-z]{2}$/.test(land),zeile);
  assert.ok(LAENDER[land]?.name && KONTINENTE[LAENDER[land].kontinent],land);
  assert.ok(existsSync(new URL(`../node_modules/flag-icons/flags/4x3/${land}.svg`,import.meta.url)),`Flagge fehlt: ${land}`);
  soll.push([id,sparte,land]);
}
assert.equal(soll.length,118);
assert.equal(new Set(soll.map(([id])=>id)).size,soll.length);
assert.deepEqual(ORDNUNG,soll.map(([id])=>id));
const vorhanden = new Set(alle.map(r=>r.id));
assert.equal(vorhanden.size,alle.length,'Doppelte Rezept-ID');
assert.deepEqual(alle.map(r=>[r.id,r.kategorie,r.herkunft.land]),soll.filter(([id])=>vorhanden.has(id)));
const fehlend = ORDNUNG.filter(id=>!vorhanden.has(id));
if (fehlend.length) console.warn(`Noch nicht geliefert (${fehlend.length}): ${fehlend.join(', ')}`);
const probeFach = fach(Object.create(null),'vorrat');
probeFach('test','Test',0,0,0);
assert.throws(()=>probeFach('test','Test',0,0,0),/Doppelte Zutat-ID: test/);
const profil = {text:'',ohne:[],vegan:false,vegetarisch:false,diabetes:false};
const mit = f => alle.filter(r => passt(r,{...profil,...f}));
const ohne = (...ohne) => mit({ohne});
for (const a of Object.values(ZUTATEN)) {
  assert.equal(typeof a.alkohol,'boolean',a.id);
  assert.equal(ZUTATEN[a.id],a);
  // Weinbrand ist ein Destillat, kein Wein. Tauschvarianten sind explizit gekennzeichnet.
  const kennung = `${a.id} ${a.name}`;
  if (/orangeat|zitronat|rosin|essig|(?<!sch)wein(?!brand)|sherry|trocken(pflaumen|obst|früchte)|getrocknete? (aprikosen|feigen|datteln)|cranberry|zitronensaft.*flasche/i.test(kennung)
      && !/ungeschwefelt/i.test(a.name)) assert.ok(a.allergene.includes('sulfite'),`Sulfit prüfen: ${a.id}`);
  const {kh,zucker,zuckerZugesetzt,kcal} = a.naehrwert;
  if (/erdnuss|erdnüsse|walnuss|haseln|kakao|champignon|hefe|zitronensaft|orangensaft/i.test(a.name)) {
    assert.ok(a.unvertraeglich.includes('histamin'),`Histamin prüfen: ${a.id}`);
  }
  if (zuckerZugesetzt > 50 || ['zucker','braun','puder','vanillezucker'].includes(a.id)) {
    assert.ok(a.unvertraeglich.includes('fruktose'),`Fruktose prüfen: ${a.id}`);
  }
  assert.ok(kh >= zucker && zucker >= zuckerZugesetzt && zuckerZugesetzt >= 0 && kcal >= 0,a.id);
  for (const t of a.tausch ?? []) assert.ok(ZUTATEN[t.gegen],t.gegen);
}
for (const r of alle) {
  const a = info(r);
  assert.equal(a.alkohol,r.zutaten.some(({z})=>ZUTATEN[z]?.alkohol),r.id);
  assert.equal(passt(r,{...profil,ohneAlkohol:true}),!a.alkohol,r.id);
  assert.deepEqual(a.unbekannteZutaten,[],r.id);
  assert.ok(!r.schlagworte.some(t=>/^ohne (Ei|Mehl|Zuckerzusatz)$/i.test(t)),r.id);
  for (const z of r.zutaten.filter(z=>z.z==='eiweiss')) assert.match(z.notiz ?? '',/aus Eiern/,r.id);
  assert.ok(r.geschichte && r.elfentipp && r.schlagworte.length && r.zutaten.length && a.gesamtMinuten > 0);
  for (const s of r.schritte) {
    assert.ok(s.text && s.timerName && s.minuten > 0 && s.art);
    if (s.art === 'backen') assert.ok(s.ofen.grad && r.bleche > 0);
  }
  assert.ok(a.jeStueck.kh > 0 && a.jeStueck.kcal > 0);
  assert.ok(a.jeStueck.freierZucker >= a.jeStueck.zuckerZugesetzt && a.jeStueck.freierZucker <= a.jeStueck.zucker,r.id);
  assert.equal(a.hinweisKH,a.jeStueck.kh>=36);
  assert.equal(a.jeStueck.be,a.jeStueck.kh/12);
  assert.equal(a.jeStueck.ke,a.jeStueck.kh/10);
  assert.equal(passt(r,{...profil,diabetes:true}),a.jeStueck.freierZucker <= 5);
  assert.equal(a.vegan,r.zutaten.every(({z}) => ZUTATEN[z].tierisch === 'nein'));
  assert.equal(a.vegetarisch,r.zutaten.every(({z}) => ZUTATEN[z].tierisch !== 'fleisch'));
  assert.deepEqual(skaliere(r,1),r.zutaten);
}
const ergebnis = {rezepte:alle.length,zutaten:Object.keys(ZUTATEN).length,plaetzchen:mit({kategorie:'plaetzchen'}).length,
  vegan:mit({vegan:true}).length,vegetarisch:mit({vegetarisch:true}).length,glutenfrei:ohne('gluten').length,
  diabetes:mit({diabetes:true}).length,nussfrei:ohne('nuesse','erdnuss').length};
for (const [k,min] of Object.entries({plaetzchen:14,vegan:6,glutenfrei:4,diabetes:4,nussfrei:3})) assert.ok(ergebnis[k]>=min,k);
const [kipferl,sterne] = alle;
assert.deepEqual(info(sterne).allergene,new Set(['nuesse','ei']));
assert.ok(info(alle.find(r => r.id==='kinderpunsch')).vegan);
const lachs = alle.find(r => r.id==='lachs-kraeuterkruste');
assert.ok(lachs.schritte.some(s=>s.ofen && s.minuten>=12 && s.minuten<=15 && s.text.includes('70 °C')));
assert.ok(info(lachs).allergene.has('fisch') && !mit({vegetarisch:true}).includes(lachs));
const kombiniert = mit({vegan:true,diabetes:true,ohne:['gluten','nuesse','fruktose']});
assert.ok(kombiniert.some(r=>r.id==='kartoffelkloesse'));
assert.deepEqual(kombiniert,alle.filter(r=>{
  const a=info(r);
  return a.vegan && a.diabetesGeeignet && !a.allergene.has('gluten') && !a.allergene.has('nuesse') && !a.unvertraeglich.has('fruktose');
}));
assert.equal(Object.keys(ALLERGEN_NAMEN).length,14);
assert.equal(Object.keys(UNVERTRAEGLICH_NAMEN).length,4);
for (const [feld,namen] of [['allergene',ALLERGEN_NAMEN],['unvertraeglich',UNVERTRAEGLICH_NAMEN]]) {
  for (const [id,label] of Object.entries(namen)) {
    assert.ok(label.length>3);
    assert.deepEqual(ohne(id),alle.filter(r => !r.zutaten.some(({z}) => ZUTATEN[z][feld].includes(id))));
  }
}
const probe = (z,menge,einheit='g') => ({...kipferl,stueck:1,zutaten:[{z,menge,einheit}]});
assert.equal(info(probe('honig',100)).jeStueck.freierZucker,82);
assert.equal(info(probe('ahorn',100)).jeStueck.freierZucker,65);
assert.equal(info(probe('apfelsaft',50,'ml')).diabetesGeeignet,true);
assert.equal(info(probe('apfelsaft',51,'ml')).diabetesGeeignet,false);
assert.equal(info(probe('apfel',100)).jeStueck.freierZucker,0);
assert.equal(info(probe('zucker',36)).hinweisKH,true);
assert.equal(info(probe('zucker',35.99)).hinweisKH,false);
assert.ok(info(alle.find(r=>r.id==='kartoffelkloesse')).hinweisKH);
assert.equal(info(alle.find(r=>r.id==='kinderpunsch')).diabetesGeeignet,false);
assert.ok(info(probe('zucker',5)).diabetesGeeignet);
assert.ok(!info(probe('zucker',5.01)).diabetesGeeignet);
assert.equal(info(probe('zucker',1,'el')).jeStueck.kh,15);
assert.deepEqual(info(probe('fehlt',1)).unbekannteZutaten,['fehlt']);
assert.ok(!passt(probe('fehlt',1),{...profil,ohne:['ei']}));
assert.match(HINWEIS,/keine medizinische Beratung/);
assert.match(HINWEIS,/Fruktosemalabsorption.*nicht geeignet bei hereditärer Fruktoseintoleranz \(HFI\)/);
assert.ok(!suche('ohne Fruktose').some(r=>r.id==='kokosmakronen'));
// Ausschlüsse sind keine Teilwortsuche. Die erwarteten Mengen unabhängig bestimmen.
for (const [text,ok] of [
  ['ohne ei',a=>!a.allergene.has('ei')], ['vegan',a=>a.vegan], ['vegetarisch',a=>a.vegetarisch],
  ['ohne nuss',a=>!a.allergene.has('nuesse')], ['ohne milch',a=>!a.allergene.has('milch')],
  ['ohne zucker',a=>a.jeStueck.zuckerZugesetzt===0], ['ohne Zucker-Zusatz',a=>a.jeStueck.zuckerZugesetzt===0],
  ['zuckerfrei',a=>a.jeStueck.zucker===0], ['glutenfrei',a=>!a.allergene.has('gluten')],
  ['laktose-frei',a=>!a.unvertraeglich.has('laktose')], ['alkoholfrei',a=>!a.alkohol],
  ['ohne Eier und Nüsse',a=>!a.allergene.has('ei') && !a.allergene.has('nuesse')],
]) {
  const erwartet=alle.filter(r=>ok(info(r)));
  assert.deepEqual(suche(text),erwartet,text);
  assert.deepEqual(mit({text}),erwartet,text);
}
const kombi=sucheMitFiltern('vegane Plätzchen ohne Nüsse');
assert.equal(kombi.erkannteFilter.text,'platzchen');
assert.equal(kombi.erkannteFilter.vegan,true);
assert.deepEqual(kombi.erkannteFilter.ohne,['nuesse']);
assert.ok(kombi.treffer.length && kombi.treffer.every(r=>info(r).vegan && !info(r).allergene.has('nuesse')));
assert.equal(erkannteFilter('ohne Alkohol').ohneAlkohol,true);
assert.deepEqual(suche('ei',[probe('weizenmehl-405',100)]),[]);
assert.equal(normalisiere('ÄÖÜ ß Café'),'aou ss cafe');
assert.equal(suche('platzchen').filter(r=>r.kategorie==='plaetzchen').length,ergebnis.plaetzchen);
assert.ok(suche('lebkuhen').some(r => r.id === 'elisenlebkuchen'));
assert.ok(suche('lebkuhen').some(r => r.id === 'vegane-lebkuchenmaenner'));
assert.equal(suche('zimt')[0],sterne);
for (const s of ['vanilekipferl','vanillekipferll','vanillakipferl','vanillekipfrel','vani','hörnchen','omas rezept mandeln']) assert.equal(suche(s)[0],kipferl,s);
assert.ok(suche('weizenmehl',[kipferl]).includes(kipferl));
assert.deepEqual(suche('  '),alle);
assert.deepEqual(suche('xyzzy'),[]);
const halbesEi = skaliere(kipferl,0.5).find(a=>a.z==='ei');
assert.equal(halbesEi.menge,0.5);
assert.equal(halbesEi.notiz,'½ Ei: verquirlen, Hälfte nehmen');
assert.equal(format(halbesEi.menge,'stk','ei'),'½ Ei');
assert.equal(skaliere(probe('ei',3,'stk'),0.5)[0].menge,1.5);
assert.equal(skaliere(probe('backpulver',1,'pck'),0.5)[0].menge,0.5);
assert.equal(format(0.5,'pck'),'½ Päckchen');
assert.equal(skaliere(probe('butter',125),0.5)[0].menge,65);
assert.equal(skaliere(probe('butter',22),0.5)[0].menge,11);
assert.equal(skaliere(probe('zimt',1,'tl'),0.6)[0].menge,0.5);
assert.equal(format(0.5,'tl'),'½ TL');
assert.equal(format(1.25,'el'),'1 ¼ EL');
assert.equal(format(2,'stk','ei'),'2 Eier');
assert.equal(rundeAnzeige(8.12),'8,1');
assert.equal(rundeAnzeige(0.68),'0,7');
assert.equal(rundeAnzeige(5),'5,0');
const tipps = tauschTipps(kipferl,{...profil,vegan:true,diabetes:true,ohne:['gluten','nuesse']}).join(' ');
for (const wort of ['Leinsamen','Backmargarine','Mehlmischung','Sonnenblumenkerne','Erythrit']) assert.ok(tipps.includes(wort),wort);
assert.deepEqual(tauschTipps(probe('milch',100,'ml'),{...profil,ohne:['milch','gluten','nuesse']}),[]);
const sulfitProfil={...profil,ohne:['sulfite']};
for (const wort of [...Object.keys(ALLERGEN_NAMEN),...Object.keys(UNVERTRAEGLICH_NAMEN)]) {
  assert.deepEqual(suche(`ohne ${wort}`),ohne(wort),wort);
  assert.deepEqual(suche(`${wort}-frei`),ohne(wort),wort);
}
assert.deepEqual(suche('ohne Mandeln'),ohne('nuesse'));
assert.deepEqual(suche('ohne Butter'),ohne('milch'));
assert.deepEqual(suche('ohne Weizen'),ohne('gluten'));
assert.deepEqual(suche('ohne Kakao'),[]);
assert.equal(erkannteFilter('ohne Kakao').unbekannterAusschluss,'kakao');
assert.deepEqual(suche('glutenfrei und laktosefrei'),ohne('gluten','laktose'));
assert.deepEqual(suche('ohne Sulfite'),ohne('sulfite'));
for (const id of ['christstollen','veganer-stollen','elisenlebkuchen','ofen-rotkohl','bratapfel','hafer-cranberry-kekse']) {
  const r=alle.find(r=>r.id===id);
  assert.ok(!passt(r,sulfitProfil),id);
  assert.ok(tauschTipps(r,sulfitProfil).some(t=>t.includes('ungeschwefelt')),id);
}
assert.match(ZUTATEN.saft.name,/frisch gepresst/);
assert.ok(!ZUTATEN.saft.allergene.includes('sulfite'));
assert.deepEqual(tauschTipps(probe('rosinen',50),{...profil,text:'ohne Fruktose',ohne:['sulfite']}),[]);
assert.deepEqual(tauschTipps(probe('rosinen',50),{...profil,ohne:['sulfite','fruktose']}),[]);
for (const id of ['reis','staerke','mais','bruehe','backpulver']) {
  assert.match(ZUTATEN[id].name,/glutenfrei/);
  assert.ok(!ZUTATEN[id].allergene.includes('gluten'));
}
assert.ok(info(alle.find(r=>r.id==='kinderpunsch')).unvertraeglich.has('histamin'));
assert.ok(ALKOHOL_NAME);
for (const alkohol of ['wein','rum','weinbrand','likoer','sherry','bier']) {
  const r = probe(alkohol,10,'ml');
  assert.equal(info(r).alkohol,true,alkohol);
  assert.equal(passt(r,{...profil,ohneAlkohol:true}),false,alkohol);
}
assert.equal(info(alle.find(r=>r.id==='kinderpunsch')).alkohol,false);
assert.equal(info(alle.find(r=>r.id==='kourabiedes')).alkohol,true);
for (const [land,daten] of Object.entries(LAENDER)) {
  const erwartet = alle.filter(r=>r.herkunft.land===land);
  assert.deepEqual(mit({land}),erwartet);
  assert.deepEqual(mit({land,kontinent:daten.kontinent}),erwartet);
  for (const r of erwartet) assert.ok(suche(daten.name).includes(r),land);
}
for (const [kontinent,name] of Object.entries(KONTINENTE)) {
  const erwartet=alle.filter(r=>LAENDER[r.herkunft.land].kontinent===kontinent);
  assert.deepEqual(mit({kontinent}),erwartet);
  assert.deepEqual(new Set(suche(name)),new Set(erwartet));
}
for (const [text,id] of [['mexiko','mexican-wedding-cookies'],['italien','ricciarelli'],['skandinavien','pepparkakor'],['asien','snowball-matcha'],['siena','ricciarelli']]) {
  assert.ok(suche(text).some(r=>r.id===id),text);
}
assert.deepEqual(mit({land:'mx',kontinent:'europa'}),[]);
assert.ok(mit({land:'gr',ohneAlkohol:true}).some(r=>r.id==='melomakarona'));
const sparten = {};
for (const kategorie of new Set(soll.map(([,k])=>k))) {
  const rezepte = mit({kategorie});
  sparten[kategorie]=rezepte.length;
  if (rezepte.length===soll.filter(([,k])=>k===kategorie).length) {
    assert.ok(rezepte.length>=20 && rezepte.length<=39,kategorie);
    assert.ok(rezepte.some(r=>info(r).vegan),`Vegan fehlt: ${kategorie}`);
    assert.ok(rezepte.some(r=>!info(r).allergene.has('gluten')),`Glutenfrei fehlt: ${kategorie}`);
    assert.ok(rezepte.some(r=>info(r).diabetesGeeignet),`Zuckerarm fehlt: ${kategorie}`);
  }
}
assert.equal(Object.keys(sparten).length,5);
if (process.env.DATEN_VOLLSTAENDIG==='1') assert.equal(fehlend.length,0,'Rezeptliste noch unvollständig');
console.log(JSON.stringify({...ergebnis,sparten,alkohol:alle.filter(r=>info(r).alkohol).length,
  laender:new Set(alle.map(r=>r.herkunft.land)).size,fehlend:fehlend.length}));
