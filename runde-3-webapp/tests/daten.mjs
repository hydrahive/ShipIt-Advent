import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REZEPTE as alle, ZUTATEN, info, skaliere, format, suche, normalisiere, passt,
  tauschTipps, ALLERGEN_NAMEN, UNVERTRAEGLICH_NAMEN, HINWEIS } from '../src/data/index.ts';

const vertrag = readFileSync(new URL('../docs/ARCHITEKTUR.md',import.meta.url),'utf8');
const liste = vertrag.split('### Rezeptliste')[1].split('## Bilder')[0];
const soll = liste.split('\n').filter(l => /^\| \S+ \(\d+\)/.test(l)).flatMap(l =>
  [...l.matchAll(/`([a-z-]+)`/g)].map(m => [m[1],l.split(' ')[1]]));
assert.equal(alle.length,27);
assert.equal(new Set(alle.map(r => r.id)).size,27);
assert.deepEqual(alle.map(r => [r.id,r.kategorie]),soll);
const profil = {text:'',ohne:[],vegan:false,vegetarisch:false,diabetes:false};
const mit = f => alle.filter(r => passt(r,{...profil,...f}));
const ohne = (...ohne) => mit({ohne});
for (const a of Object.values(ZUTATEN)) {
  const {kh,zucker,zuckerZugesetzt,kcal} = a.naehrwert;
  assert.ok(kh >= zucker && zucker >= zuckerZugesetzt && zuckerZugesetzt >= 0 && kcal >= 0,a.id);
  for (const t of a.tausch ?? []) assert.ok(ZUTATEN[t.gegen],t.gegen);
}
for (const r of alle) {
  const a = info(r);
  assert.deepEqual(a.unbekannteZutaten,[],r.id);
  assert.ok(r.geschichte && r.elfentipp && r.schlagworte.length && r.zutaten.length && a.gesamtMinuten > 0);
  for (const s of r.schritte) {
    assert.ok(s.text && s.timerName && s.minuten > 0 && s.art);
    if (s.art === 'backen') assert.ok(s.ofen.grad && r.bleche > 0);
  }
  assert.ok(a.jeStueck.kh > 0 && a.jeStueck.kcal > 0);
  assert.equal(a.jeStueck.be,a.jeStueck.kh/12);
  assert.equal(a.jeStueck.ke,a.jeStueck.kh/10);
  assert.equal(passt(r,{...profil,diabetes:true}),a.jeStueck.zuckerZugesetzt <= 5);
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
assert.ok(info(lachs).allergene.has('fisch') && !mit({vegetarisch:true}).includes(lachs));
assert.deepEqual(mit({vegan:true,diabetes:true,ohne:['gluten','nuesse','fruktose']}).map(r=>r.id),['kartoffelkloesse']);
assert.equal(Object.keys(ALLERGEN_NAMEN).length,14);
assert.equal(Object.keys(UNVERTRAEGLICH_NAMEN).length,4);
for (const [feld,namen] of [['allergene',ALLERGEN_NAMEN],['unvertraeglich',UNVERTRAEGLICH_NAMEN]]) {
  for (const [id,label] of Object.entries(namen)) {
    assert.ok(label.length>3);
    assert.deepEqual(ohne(id),alle.filter(r => !r.zutaten.some(({z}) => ZUTATEN[z][feld].includes(id))));
  }
}
const probe = (z,menge,einheit='g') => ({...kipferl,stueck:1,zutaten:[{z,menge,einheit}]});
assert.ok(info(probe('zucker',5)).diabetesGeeignet);
assert.ok(!info(probe('zucker',5.01)).diabetesGeeignet);
assert.equal(info(probe('zucker',1,'el')).jeStueck.kh,15);
assert.deepEqual(info(probe('fehlt',1)).unbekannteZutaten,['fehlt']);
assert.ok(!passt(probe('fehlt',1),{...profil,ohne:['ei']}));
assert.match(HINWEIS,/keine medizinische Beratung/);
assert.equal(normalisiere('ÄÖÜ ß Café'),'aou ss cafe');
assert.equal(suche('platzchen').filter(r=>r.kategorie==='plaetzchen').length,16);
assert.ok(suche('lebkuhen').some(r => r.id === 'elisenlebkuchen'));
assert.ok(suche('lebkuhen').some(r => r.id === 'vegane-lebkuchenmaenner'));
assert.equal(suche('zimt')[0],sterne);
for (const s of ['vanilekipferl','vanillekipferll','vanillakipferl','vanillekipfrel','vani','hörnchen','omas rezept mandeln']) assert.equal(suche(s)[0],kipferl,s);
assert.ok(suche('weizenmehl',[kipferl]).includes(kipferl));
assert.deepEqual(suche('  '),alle);
assert.deepEqual(suche('xyzzy'),[]);
assert.equal(skaliere(kipferl,0.5).find(a=>a.z==='ei').menge,1);
assert.equal(skaliere(probe('butter',125),0.5)[0].menge,65);
assert.equal(skaliere(probe('butter',22),0.5)[0].menge,11);
assert.equal(skaliere(probe('zimt',1,'tl'),0.6)[0].menge,0.5);
assert.equal(format(0.5,'tl'),'½ TL');
assert.equal(format(1.25,'el'),'1 ¼ EL');
assert.equal(format(2,'stk','ei'),'2 Eier');
const tipps = tauschTipps(kipferl,{...profil,vegan:true,diabetes:true,ohne:['gluten','nuesse']}).join(' ');
for (const wort of ['Leinsamen','Backmargarine','Mehlmischung','Sonnenblumenkerne','Erythrit']) assert.ok(tipps.includes(wort),wort);
assert.deepEqual(tauschTipps(probe('milch',100,'ml'),{...profil,ohne:['milch','gluten','nuesse']}),[]);
console.log(JSON.stringify(ergebnis));
