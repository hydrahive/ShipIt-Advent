import assert from 'node:assert/strict';
import { launch, preview } from './tools/browser.mjs';
import { REZEPTE, skaliere, format, info, HINWEIS, tauschTipps } from '../src/data/index.ts';

const gpu = process.argv.includes('--gpu');
const helfer = gpu ? await import('../../runde-1-diorama/tests/tools/gpu-page.mjs') : null;
const server = await preview();
const geraete = [], fehler = [];
const rezept = REZEPTE.find(r => r.id === 'vanillekipferl');
const ziel = (r, teil) => `#/rezept/${r.id}/${teil}`;
const mengen = (r,f) => skaliere(r,f).map(({menge,einheit,z}) => format(menge,einheit,z));
const diabetes = REZEPTE.filter(r => info(r).jeStueck.zuckerZugesetzt <= 5).map(r => r.id);
let browser, renderer;
try {
  browser = await launch({gpu});
  for (const [name,width,height] of [['handy',390,844],['desktop',1440,900],['tablet',820,1180]]) {
    const page = await browser.newPage({viewport:{width,height}, hasTouch:true, isMobile:width < 900});
    page.setDefaultTimeout(6000);
    page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
    page.on('pageerror', e => fehler.push(e.message));
    page.on('response', r => { if (r.status() >= 400) fehler.push(r.url()); });
    page.on('requestfailed', r => fehler.push([r.url(),r.failure()?.errorText]));
    if (gpu) await helfer.watchGpuPage(page);
    await page.goto(server.url + '#/');
    if (gpu) {
      await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
      await helfer.waitForGpuPage(page);
      renderer = await page.evaluate(() => {
        const gl = window.__gpuPage.contexts[0];
        return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
      });
      assert.doesNotMatch(renderer,/swiftshader|llvmpipe/i);
    }
    const l = s => page.locator(s);
    const bild = async teil => {
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => Promise.all([...document.querySelectorAll('.rz-foto img')].map(img => img.decode())));
      assert.deepEqual(await l('.buch-text').evaluateAll(els => els.filter(e => e.scrollWidth > e.clientWidth+1).map(e => e.parentNode.dataset.hash)),[]);
      if (gpu) await page.screenshot({path:`../_work/qa/r3-engine-altbuch/test/${name}-${teil}.png`});
    };
    const warten = hash => page.waitForFunction(h => location.hash === h && !window.__R3__.buch.zustand().aktiv && document.querySelector(`[data-hash="${h}"]`), hash);
    const gehe = async hash => {
      await page.evaluate(h => {location.hash = h;},hash);
      await warten(hash);
    };
    async function wischen(teil) {
      const cdp = await page.context().newCDPSession(page);
      const {x,y,width:w,height:h} = await l('.buch-buehne').boundingBox();
      for (let i=0;i<=8;i++) await cdp.send('Input.dispatchTouchEvent',{
        type:i?'touchMove':'touchStart',touchPoints:[{x:x+w-9-w*i/10,y:y+h*.55}]
      });
      // Finger am Ziel kurz halten: Wischen ohne inertialen Nachlauf vor dem nächsten Tipp.
      await page.waitForTimeout(150);
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await warten(ziel(rezept,teil));
      await cdp.detach();
    }
    await bild('einband');
    await l('.buch-knopf').tap();
    await warten('#/inhalt');
    await l('[data-hash="#/inhalt"] .buch-mehr').waitFor();
    assert.equal(await l('.buch-inhalt a[href^="#/rezept/"]').count(),REZEPTE.length);
    await bild('inhalt');
    await l('.buch-inhalt a[href$="/vanillekipferl/zutaten"]').tap();
    await warten(ziel(rezept,'zutaten'));
    await bild('zutaten');
    if (rezept.herkunft) {
      assert.equal(await l('.rz-land img').count(),1);
      assert.ok(await l('.rz-land img').evaluate(async img=>{await img.decode();return img.naturalWidth>0}));
      assert.match(await l('.rz-land').innerText(),/Österreich/);
    }
    const sichtbar = await l('.rz-mengen p').evaluateAll(ps => ps.filter(p => {
      const rand = p.closest('.buch-text').getBoundingClientRect().bottom;
      return p.getBoundingClientRect().bottom <= rand - 28;
    }).length);
    assert.ok(sichtbar >= 5);
    const zeilen = l('.rz-mengen strong');
    assert.deepEqual(await zeilen.allTextContents(),mengen(rezept,1));
    await l('.rz-regler button').last().tap();
    await l('.rz-regler output').filter({hasText:'50 Stück'}).waitFor();
    assert.deepEqual(await zeilen.allTextContents(),mengen(rezept,1.25));
    // Plaketten seit Lead 012 einheitlich über plakette() (fx 016): .plakette[data-zeichen=<allergen>]
    assert.equal(await l('.rz-plaketten .plakette').evaluateAll((els,ids) => els.filter(e => ids.includes(e.dataset.zeichen)).length, [...info(rezept).allergene]),info(rezept).allergene.size);
    assert.match(await l('.rz-werte').textContent(),/8,12 g KH.*0,68 BE · 0,81 KE/);
    assert.equal(await l('.rz-hinweis').textContent(),HINWEIS);
    const korb = await page.evaluate(() => !!window.__R3__.planer?.korb?.inKorb);
    assert.equal(await l('.rz-korb').count(),Number(korb));
    if (korb) {
      await l('.rz-korb').tap();
      assert.equal(await page.evaluate(() => window.__R3__.planer.korb()[0].faktor),1.25);
    }
    const abschnitt = '[data-hash$="/zutaten"]';
    const mehr = l(abschnitt+' .buch-mehr');
    await mehr.tap();
    await page.waitForFunction(() => document.querySelector('[data-hash$="/zutaten"] .buch-text').scrollTop > 0);
    for (let n=0;n<6 && await mehr.isVisible();n++) await mehr.tap();
    assert.ok(await mehr.isHidden());
    await bild('naehrwerte');
    if (width < 900) await wischen('zubereitung');
    else { await l('[data-hash$="/zubereitung"] > a').tap(); await warten(ziel(rezept,'zubereitung')); }
    await bild('zubereitung');
    assert.equal(await l('.rz-start').count(),rezept.schritte.filter(s=>s.minuten).length);
    assert.ok((await l('.rz-uhr').first().boundingBox()).width >= 18);
    await l('.rz-nummer').first().tap();
    await l('.rz-schritt[aria-pressed=true]').waitFor();
    await bild('abgehakt');
    await l('.rz-start').first().tap();
    await l('.uhr-band a').waitFor();
    assert.ok(await l('.rz-toast').isVisible());
    const timer = await page.evaluate(() => window.__R3__.timer.alle()[0]);
    assert.equal(timer.rezeptId,rezept.id);
    assert.equal(timer.dauerMs,600000);
    assert.equal(await l('.rz-ablauf').count(),1);
    await gehe(ziel(REZEPTE[1],'zutaten'));
    await page.evaluate(h => {location.hash = h;},ziel(rezept,'timer'));
    await warten(ziel(rezept,'zubereitung'));
    await page.evaluate(h => {location.hash = h;},ziel(rezept,'geschichte'));
    await warten(ziel(rezept,'zutaten'));
    await l('.rz-notiz').evaluate(e=>e.closest('.buch-text').scrollTop=e.offsetTop);
    assert.equal(await l('.rz-notiz .stempel').textContent(),'Elfen-geprüft');
    assert.match(await l('.rz-notiz').innerText(),/Gesamtzeit inkl. Kühlen: 92 min/);
    await bild('notiz');
    await page.evaluate(id=>window.__R3__.timer.stopp(id),timer.id);
    await gehe('#/inhalt');
    await page.evaluate(()=>window.__R3__.suche.setze({diabetes:true}));
    assert.deepEqual(await page.evaluate(()=>window.__R3__.suche.treffer()),diabetes);
    await page.evaluate(()=>window.__R3__.suche.setze({ohne:['nuesse']}));
    assert.ok(await l('.buch-konflikt[href$="/zimtsterne/zutaten"]').count());
    await l('.buch-konflikt[href$="/zimtsterne/zutaten"]').tap();
    await warten('#/rezept/zimtsterne/zutaten');
    assert.match(await l('.rz-warnung').innerText(),/Nüsse.*passt nicht/);
    assert.deepEqual(await l('.rz-tipps p').allTextContents(),tauschTipps(REZEPTE.find(r=>r.id==='zimtsterne'),{ohne:['nuesse']}));
    assert.match(await l('.rz-tipps').innerText(),/Sonnenblumenkerne/);
    await bild('profil');
    // Nach Inhalt und Suche zählen zwei Blätter je Rezept, dann vier Planerseiten.
    await page.evaluate(()=>window.__R3__.suche.setze({kategorie:'getraenke'}));
    await gehe('#/timer');
    const zahlen = () => l('.buch-papier > small').evaluateAll(ns => ns.map(n => Number(n.textContent.replace(/\D/g,''))));
    const letzte = 6 + REZEPTE.filter(r=>r.kategorie==='getraenke').length*2;
    assert.deepEqual(await zahlen(),width >= 900 ? [letzte-1,letzte] : [letzte]);
    assert.equal(await l('#buch-reiter [aria-current]').textContent(),'Uhren');
    await bild('seitenzahlen');
    await gehe('#/rezept/kinderpunsch/zutaten');
    assert.equal(await l('#buch-reiter [aria-current]').textContent(),'Getränke');
    await bild('reiter');
    await gehe('#/timer');
    await page.evaluate(()=>window.__R3__.suche.setze({diabetes:true}));
    assert.equal((await zahlen()).at(-1), 6 + 2*diabetes.length);
    geraete.push({name,width,height,sichtbar,menge:50,timer:timer.name,korb});
    await page.close();
  }
  assert.deepEqual(fehler,[]);
  console.log(JSON.stringify({gpu,renderer,hasTouch:true,geraete,diabetes:diabetes.length,fehler}));
} finally { await browser?.close(); server.stop(); }
