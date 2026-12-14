import assert from 'node:assert/strict';
import { launch, preview } from './tools/browser.mjs';
import { REZEPTE, skaliere, format, info, HINWEIS, tauschTipps } from '../src/data/index.ts';

// Eine Messlatte am hinteren (kleinsten) Rand erfasst Perspektive und Neigung.
// Die Pixel unter den Textzeilen stammen aus einer Aufnahme ohne Glyphen.
async function lesbarkeit(page) {
  // Lead 029: Lage erst messen, wenn die Hütte (3D bzw. SwiftShader-Rückfall) --buch-y nicht mehr ändert –
  // sonst liegen Messung und Screenshot an verschiedenen Stellen (Kontrast 1,0 statt ≥ 4,5).
  await page.waitForFunction(() => {
    const w = window, y = getComputedStyle(document.documentElement).getPropertyValue('--buch-y'), t = performance.now();
    if (w.__lageY !== y) { w.__lageY = y; w.__lageT = t; }
    return t - w.__lageT > 2000;
  }, null, { timeout: 20000, polling: 250 });
  const messung = await page.evaluate(() => {
    const feld = document.querySelector('.buch-buehne');
    const probe = document.createElement('i');
    probe.style.cssText = 'position:absolute;top:0;left:50%;height:16px;width:1px;pointer-events:none';
    feld.append(probe);
    const faktor = probe.getBoundingClientRect().height/16;
    probe.remove();
    const winkel = Math.acos(new DOMMatrix(getComputedStyle(feld).transform).m22)*180/Math.PI;
    const farbe = document.createElement('canvas').getContext('2d');
    const zeilen = [];
    let min = Infinity;
    // Lead 021: .rz-start (kleiner Einzel-Timer-Knopf, Wunsch N64 „alle etwas kleiner“) ist Knopfbeschriftung, kein Fließtext –
    // eigene Grenze ≥ 13 px effektiv (siehe knopfMin), Fließtext bleibt ≥ 15 px.
    for (const el of document.querySelectorAll('.buch-papier :is(.ablauf-start,.rz-mengen p,.rz-mengen strong,.rz-schritt,.rz-land,.rz-untertitel,.rz-regler output,.rz-korb,.plakette,.rz-hinweis,.rz-werte p,.rz-notiz p),.buch-papier>a,.buch-papier>small')) {
      const css = getComputedStyle(el);
      if (!el.getClientRects().length) continue;
      min = Math.min(min,parseFloat(css.fontSize)*faktor);
      const papier = el.closest('.buch-text') ?? el.closest('.buch-papier');
      const rand = papier.getBoundingClientRect();
      const verdeckt = papier.classList.contains('buch-fade') ? parseFloat(getComputedStyle(papier).getPropertyValue('--buch-rest')) + 12 : 0;
      farbe.fillStyle = css.color;
      farbe.fillRect(0,0,1,1);
      const rgb = [...farbe.getImageData(0,0,1,1).data];
      for (const kind of el.childNodes) {
        if (kind.nodeType !== Node.TEXT_NODE || !kind.textContent.trim()) continue;
        const range = document.createRange(); range.selectNodeContents(kind);
        for (const r of range.getClientRects()) {
          if (r.top < rand.top || r.bottom > rand.bottom - verdeckt) continue;
          zeilen.push({rgb, x:r.left, y:r.top+r.height/2, w:r.width});
        }
      }
    }
    let knopfMin = Infinity;
    for (const el of document.querySelectorAll('.buch-papier .rz-start')) if (el.getClientRects().length)
      knopfMin = Math.min(knopfMin, parseFloat(getComputedStyle(el).fontSize)*faktor);
    return {min,winkel,zeilen,knopfMin};
  });
  // Keine einzelne Schneeflocke oder Staubpartikel als Papierfarbe messen.
  const style = await page.addStyleTag({content:'#deko {visibility:hidden} .buch-papier,.buch-papier * {-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration:none!important}'});
  const bild = await page.screenshot();
  await style.evaluate(el=>el.remove());
  const kontrast = await page.evaluate(async ({zeilen,png}) => {
    const img = new Image();img.src = 'data:image/png;base64,'+png;await img.decode();
    const c = document.createElement('canvas');c.width=img.width;c.height=img.height;
    const ctx = c.getContext('2d');ctx.drawImage(img,0,0);
    function hell(rgb) {
      const [r,g,b] = Array.from(rgb,x=>x/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
      return .2126*r+.7152*g+.0722*b;
    }
    let aa=Infinity;
    for(const {rgb,x,y,w} of zeilen) for(const t of [.2,.5,.8]) {
      const a=hell(rgb),b=hell(ctx.getImageData(Math.round(x+w*t),Math.round(y),1,1).data);
      aa=Math.min(aa,(Math.max(a,b)+.05)/(Math.min(a,b)+.05));
    }
    return aa;
  },{zeilen:messung.zeilen,png:bild.toString('base64')});
  assert.ok(messung.zeilen.length>2 && messung.min>=15 && kontrast>=4.5, JSON.stringify({min:messung.min,kontrast}));
  assert.ok(messung.knopfMin===Infinity || messung.knopfMin>=13, `Timer-Knopf zu klein: ${messung.knopfMin}`);
  assert.ok(messung.winkel<=4 || (messung.winkel>=7.99 && messung.winkel<=14.01));
  return {px:+messung.min.toFixed(2),grad:+messung.winkel.toFixed(2),aa:+kontrast.toFixed(2),proben:messung.zeilen.length*3};
}

const gpu = process.argv.includes('--gpu');
const helfer = gpu ? await import('../../runde-1-diorama/tests/tools/gpu-page.mjs') : null;
const server = await preview();
const geraete = [], fehler = [];
const rezept = REZEPTE.find(r => r.id === 'vanillekipferl');
const ziel = (r, teil) => `#/rezept/${r.id}/${teil}`;
const mengen = (r,f) => skaliere(r,f).map(({menge,einheit,z}) => format(menge,einheit,z));
// Lead 023: Diabetes-Filter rechnet seit 031 mit freiem Zucker (zugesetzt + Saft/Honig/Sirup, Prüfung 018 W1).
const diabetes = REZEPTE.filter(r => info(r).diabetesGeeignet).map(r => r.id);
let browser, renderer;
try {
  browser = await launch({gpu});
  for (const [name,width,height] of [['handy',390,844],['desktop',1440,900],['quer',1180,820],['tablet',820,1180]]) {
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
      const lokal = await l('.buch-buehne').evaluate(e=>e.clientWidth);
      for (let i=0;i<=8;i++) await cdp.send('Input.dispatchTouchEvent',{
        type:i?'touchMove':'touchStart',touchPoints:[{x:x+(w+lokal)/2-12-w*i/10,y:y+h*.55}]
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
    // Lead 037: Unter SwiftShader wechselt die Hütte nach ~5 s auf die Bildfassung, das Buch rückt dabei – Tipp darf warten, bis es ruht.
    await l('.buch-inhalt a[href$="/vanillekipferl/zutaten"]').tap({timeout:15000});
    await warten(ziel(rezept,'zutaten'));
    await bild('zutaten');
    const links = await lesbarkeit(page);
    const flecken = await l('.buch-fleck').evaluateAll(els=>els.map(f=>{
      const rand=f.parentElement, satz=rand.closest('.buch-papier').querySelector('.buch-text');
      const css=getComputedStyle(satz);
      return getComputedStyle(rand).overflow==='hidden' && rand.offsetWidth <= Math.min(parseFloat(css.paddingLeft),parseFloat(css.paddingRight));
    }));
    assert.ok(flecken.length>=3 && flecken.every(Boolean));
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
    assert.match(await l('.rz-werte').textContent(),/8,1 g KH.*0,7 BE · 0,8 KE/);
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
    const rechts = await lesbarkeit(page);
    // Lead 029: Seit 034 gibt es vor dem Start keine Einzel-Startknöpfe und kein Abhaken mehr – nur EINEN Einstieg
    // „Ablauf starten“ (tests/ablauf.mjs prüft den Ablauf vollständig). Hier: genau ein Startknopf, Zeitangaben als Text.
    assert.equal(await l('.rz-ablauf .ablauf-start').count(),1);
    assert.equal(await l('.rz-start:visible').count(),0);
    const stempel = await l('.ablauf-start').evaluate(e=>{
      const css = getComputedStyle(e);
      return [css.backgroundColor,css.color];
    });
    assert.deepEqual(stempel,['rgb(122, 12, 31)','rgb(255, 250, 242)']);
    await bild('abgehakt');
    await l('.rz-ablauf .ablauf-start').first().tap();
    await l('.ablauf-aktiv').first().waitFor();
    const timer = { rezeptId: await page.evaluate(() => JSON.parse(localStorage.getItem('wb3:ablauf') || '{}').rezeptId), id: null };
    assert.equal(timer.rezeptId,rezept.id);
    await l('.ablauf-abbruch').first().tap();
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
    geraete.push({name,width,height,links,rechts,sichtbar,menge:50,timer:timer.name,korb});
    await page.close();
  }
  assert.deepEqual(fehler,[]);
  console.log(JSON.stringify({gpu,renderer,hasTouch:true,geraete,diabetes:diabetes.length,fehler}));
} finally { await browser?.close(); server.stop(); }
