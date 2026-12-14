import assert from 'node:assert/strict';
import { launch, preview } from './tools/browser.mjs';

const gpu = process.argv.includes('--gpu');
const server = await preview();
const fehler = [], geraete = [];
let browser;
try {
  browser = await launch({ gpu });
  for (const [width,height,name] of [[1440,900,'desktop'],[1180,820,'quer'],[390,844,'handy'],[820,1180,'tablet']]) {
    const kontext = await browser.newContext({ viewport:{width,height}, hasTouch:true, permissions:['clipboard-read','clipboard-write'] });
    const page = await kontext.newPage();
    page.setDefaultTimeout(5000);
    page.on('pageerror', e => fehler.push(e.message));
    page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
    page.on('requestfailed', r => fehler.push([r.url(), r.failure()?.errorText]));
    const shot = async datei => {
      if (gpu) await page.screenshot({path:`../_work/qa/r3-engine-kochbuch/${datei}.png`});
    };
    await page.addInitScript(() => {
      window.papier = 0;
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function(...args) {
        // Blätter-Puffer: 0,30 s seit N65 (Lead 017), vorher 0,32 s.
        if (Math.abs(this.buffer?.duration - .3) < .001) window.papier++;
        return start.apply(this,args);
      };
    });
    await page.goto(server.url + '#/');
    const hash = () => new URL(page.url()).hash;
    const fertig = async vorher => {
      await page.waitForFunction(h => location.hash !== h && !window.__R3__.buch.zustand().aktiv, vorher);
      return hash();
    };
    const tap = async selector => {
      const vorher = hash();
      await page.locator(selector).tap();
      return fertig(vorher);
    };
    if (width === 1440) await shot('einband');
    assert.equal(await tap('.buch-knopf'), '#/inhalt');
    const anzahl = await page.locator('.buch-papier').count();
    assert.equal(anzahl, width >= 900 ? 2 : 1);
    await shot(name === 'desktop' ? 'doppelseite' : name);
    async function messen() {
      await page.evaluate(async () => {
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        await Promise.all(document.querySelector('.buch').getAnimations().map(a=>a.finished));
      });
      return page.locator('.buch-buehne').boundingBox();
    }
    // Lead 029: Die 3D-Hütte (030b) wird nachgeladen und setzt --buch-* erst dann; vorher misst man den Fallback.
    await page.waitForFunction(() => !window.__R3__?.huette || window.__R3__.huette.anker(), null, { timeout: 15000 });
    // Ohne GPU (SwiftShader) fällt die Hütte auf schwachen Formaten nach einigen Sekunden < 24 FPS absichtlich auf die
    // Bildfassung zurück (src/huette/index.ts:54) und setzt --buch-y neu. Warten, bis die Lage 2 s stabil ist.
    await page.waitForFunction(() => {
      const w = window, y = getComputedStyle(document.documentElement).getPropertyValue('--buch-y'), t = performance.now();
      if (w.__lageY !== y) { w.__lageY = y; w.__lageT = t; }
      return t - w.__lageT > 2000;
    }, null, { timeout: 20000, polling: 250 });
    const tisch = await messen();
    assert.ok(tisch.y >= height * (width >= 900 ? 1/3 : .25),JSON.stringify(tisch));
    if (width >= 900) assert.ok(tisch.width <= width*.58 && tisch.height <= height*.7);
    assert.equal(await page.locator('.elf-rand:visible').count(),0);
    assert.equal(await page.locator('#elf .elf-tipp:visible').count(),1);
    assert.ok(await page.locator('.buch-papier .rand-0:visible').count());
    assert.equal(await page.locator('.buch-mehr span:visible').count(),1);
    const band = await page.locator('.buch-fuss').boundingBox();
    assert.ok(band.y <= tisch.y+tisch.height && band.y+band.height <= height);
    const luft = await page.locator('.buch-fuss button,.buch-nah').evaluateAll(els=>Math.min(...els.map(el=>innerHeight-el.getBoundingClientRect().bottom)));
    assert.ok(luft >= 8, `Randabstand ${luft}px`);
    await page.locator('.buch-nah').tap();
    const nah = await messen();
    assert.ok(nah.height > tisch.height && nah.y < tisch.y, JSON.stringify({tisch,nah}));
    await page.locator('.buch-nah').tap();
    assert.deepEqual(await messen(),tisch);
    const ton = page.locator('.ton-feld button');
    if (await ton.count()) {
      assert.ok(await page.evaluate(() => window.papier > 0));
      await ton.tap();
      await page.locator('#ton-menue input').first().uncheck();
      await ton.tap();
      await page.evaluate(() => window.papier = 0);
    }
    // Jeder Knopf braucht einen zugänglichen Namen (aria-label ODER sichtbarer Text). Lead 006: Seiteninhalte
    // anderer Module (z. B. Filter-Chips der Suche) haben Text statt aria-label – das ist barrierefrei.
    assert.deepEqual(await page.$$eval('.buch button', bs => bs.filter(b => !(b.getAttribute('aria-label') || b.textContent.trim())).map(b => b.outerHTML.slice(0, 80))), []);
    if (width < 900) await page.locator('.buch-menue').tap();
    const marker = await page.locator('#buch-reiter a').evaluateAll(as=>as.map(a=>a.getBoundingClientRect().height));
    assert.ok(marker.length >= 8 && Math.min(...marker)>=44);
    if (width < 900) await page.locator('.buch-menue').tap();
    // Die breiteste Stelle liegt vorn, gewischt wird am schmaleren mittleren Querschnitt.
    const cdp = await page.context().newCDPSession(page);
    async function zug(anteil, maus = false) {
      const {x,y,width:w,height:h} = await page.locator('.buch-buehne').boundingBox();
      const lokal = await page.locator('.buch-buehne').evaluate(el=>el.clientWidth);
      const rechts = x+(w+lokal)/2-12, mitte = y+h*.5;
      if (maus) {
        await page.mouse.move(rechts,mitte);
        await page.mouse.down();
        await page.mouse.move(rechts-w*anteil,mitte,{steps:9});
        await page.mouse.up();
      } else {
        const touch = (type,t) => cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:rechts-t*w,y:mitte}]});
        await touch('touchStart',0);
        for (let i=1;i<=8;i++) await touch('touchMove',anteil*i/8);
        await touch('touchEnd',0);
      }
    }
    await zug(.25,true);
    await page.waitForFunction(() => !window.__R3__.buch.zustand().aktiv);
    assert.equal(hash(),'#/inhalt');
    const folge = [];
    for (let i=0;i<3;i++) {
      const vorher = hash();
      await zug(.8);
      folge.push(await fertig(vorher));
    }
    if (await ton.count()) assert.equal(await page.evaluate(() => window.papier),0);
    assert.match(folge[2],width >= 900 ? /\/zutaten$/ : /\/zubereitung$/);
    await page.goBack();
    await fertig(folge[2]);
    assert.equal(hash(),folge[1]);
    await page.keyboard.press('ArrowRight');
    assert.equal(await fertig(folge[1]),folge[2]);
    const vorher = hash();
    await zug(.75,true);
    await fertig(vorher);
    assert.equal(await tap('.buch-fuss button:first-child'),vorher);
    await page.locator('.buch-fuss button:nth-child(2)').tap();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()),page.url());
    if (width === 1440 && gpu) {
      await page.evaluate(() => { const b=window.__R3__.buch; b.blaettern(1); b.anhalten(.42); });
      await shot('mitte');
      await page.evaluate(() => window.__R3__.buch.fortsetzen());
      await fertig(vorher);
    }
    if (await page.locator('.buch-menue').isVisible()) await page.locator('.buch-menue').tap();
    assert.equal(await tap('#buch-reiter a[href="#/timer"]'),'#/timer');
    await page.emulateMedia({reducedMotion:'reduce'});
    if (await page.locator('#deko canvas').count()) await page.locator('#deko canvas').waitFor({state:'hidden'});
    await page.evaluate(() => window.__R3__.buch.blaettern(-1));
    assert.equal(await page.locator('.buch-streifen').count(),0);
    await fertig('#/timer');
    await tap('.buch-fuss button:last-child');
    await page.locator(".buch-fuss button:first-child").focus();
    await page.keyboard.press('Tab');
    assert.ok(await page.evaluate(() => document.activeElement.matches('.buch-fuss button:focus-visible') && getComputedStyle(document.activeElement).outlineStyle !== 'none'));
    await page.setViewportSize({width:840,height:600});
    await page.waitForFunction(() => window.__R3__.buch.zustand().doppelt && document.querySelectorAll(".buch-papier").length === 2);
    assert.equal(await page.locator('.buch-papier').count(),2);
    await page.locator('.buch-menue').tap();
    for (const label of ['Plätzchen','Kuchen & Stollen','Festessen','Getränke','Einkaufsliste','Uhren']) {
      assert.ok(await page.locator('#buch-reiter').getByRole('link',{name:label,exact:true}).isVisible());
    }
    assert.equal(await tap('#buch-reiter a[href="#/rezept/vanillekipferl/zutaten"]'),'#/rezept/vanillekipferl/zutaten');
    const direkt = await page.context().newPage();
    direkt.on('pageerror', e => fehler.push(e.message));
    direkt.on('requestfailed', r => fehler.push([r.url(),r.failure()?.errorText]));
    direkt.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
    await direkt.goto(page.url(),{waitUntil:'networkidle'});
    assert.equal(await direkt.locator('[data-hash="#/rezept/vanillekipferl/zutaten"]').count(),1);
    geraete.push({width,height,anzahl,folge,luft:Math.floor(luft),buch:[tisch.width,tisch.height,tisch.y].map(Math.round),nah:Math.round(nah.height)});
    await page.context().close();
  }
  assert.deepEqual(fehler,[]);
  console.log(JSON.stringify({gpu,hasTouch:true,geraete,fehler}));
} finally { await browser?.close(); server.stop(); }
