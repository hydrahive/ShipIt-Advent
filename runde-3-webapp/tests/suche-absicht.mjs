// Lead 023 (Prüfung 018 K1): Ernährungswünsche im Suchtext wirken als Filter und erscheinen als Chip; 0 unpassende Treffer.
import assert from 'node:assert/strict';
import { launch, preview } from './tools/browser.mjs';
import { REZEPTE, info, suche } from '../src/data/index.ts';
const srv = await preview(Number(process.env.SHIPIT_PORT ?? 18266)); const b = await launch();
const fehler = []; const erg = {};
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  p.on('pageerror', e => fehler.push(e.message)); p.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  await p.goto(srv.url + '#/suche'); await p.waitForSelector('.rezeptsuche input, input[type=search]');
  const feld = p.locator('.rezeptsuche input, input[type=search]').first();
  const pruef = { 'ohne ei': r => !info(r).allergene.has('ei'), 'vegan': r => info(r).vegan, 'ohne nuss': r => !info(r).allergene.has('nuesse'), 'ohne milch': r => !info(r).allergene.has('milch') };
  for (const [q, ok] of Object.entries(pruef)) {
    await feld.fill(q);
    // Lead 029: unter Last kam die Messung vor der Entprellung (120 ms) – warten, bis die Trefferliste den Filter widerspiegelt.
    const soll = suche(q).length;
    await p.waitForFunction(n => window.__R3__.suche.treffer().length === n, soll, { timeout: 8000 });
    const ids = await p.evaluate(() => window.__R3__.suche.treffer());
    const falsch = ids.filter(id => !ok(REZEPTE.find(r => r.id === id)));
    const chip = await p.locator('.chip.erkannt').count();
    erg[q] = { treffer: ids.length, falsch, chip };
    assert.deepEqual(falsch, [], q); assert.ok(chip >= 1, `Chip fehlt: ${q}`); assert.ok(ids.length > 0, `keine Treffer: ${q}`);
  }
  await p.locator('.chip.erkannt').first().tap(); await p.waitForTimeout(300);
  erg.uebernommen = await p.evaluate(() => JSON.parse(localStorage.getItem('wb3:profil') || '{}'));
  assert.deepEqual(fehler, []);
  console.log(JSON.stringify({ ok: true, erg }));
} finally { await b.close(); srv.stop(); }
