import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { launch, preview } from './tools/browser.mjs';
const dir = '../_work/qa/r3-audio-gestalt/nachher';
await mkdir(dir, {recursive:true});
const browser = await launch({gpu:true});
const errors = [], result = [];
let server;
try {
  server = await preview();
  for (const [width,height] of [[390,844],[820,1180],[1440,900]]) {
    const page = await browser.newPage({viewport:{width,height}, hasTouch:true});
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
    await page.goto(server.url+'#/timer');
    await page.waitForFunction(()=>window.__R3__?.timer);
    await page.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:10000});
    await page.context().grantPermissions(['notifications','screen-wake-lock']);
    await page.evaluate(()=>document.fonts.ready);
    await page.locator('.uhr-tipp img').evaluate(img=>img.decode());
    await page.screenshot({path:`${dir}/${width}-leer.png`});
    const wahl = page.locator('.uhr-wahl button');
    assert.deepEqual(await wahl.allTextContents(),['5','8','10','12','15','20','30']);
    assert.ok(await wahl.evaluateAll(bs=>bs.every(b=>b.offsetWidth>=52 && b.offsetHeight>=52)));
    assert.equal(await page.locator('.uhr-zeiten img').count(),4);
    await page.locator('.uhr-zeiten button').first().tap();
    assert.equal(await page.evaluate(()=>window.__R3__.timer.alle()[0].dauerMs),480000);
    await page.locator('.uhr-stopp').tap();
    await wahl.nth(1).tap();
    await wahl.nth(2).tap();
    await wahl.first().tap();
    await page.locator('.uhr-karte').nth(1).locator('button').first().tap();
    await page.locator('.uhr-karte').nth(2).getByText('+1 min').tap();
    const before = await page.evaluate(()=>Date.now());
    await page.reload();
    await page.waitForFunction(()=>window.__R3__?.timer);
    const times = await page.evaluate(before=>{
      const elapsed = Date.now()-before;
      return window.__R3__.timer.alle().map(t=>Math.round((t.restMs+(t.endeMs?elapsed:0))/1000));
    },before);
    assert.equal(times.length,3);
    times.forEach((s,i)=>assert.ok(Math.abs(s-[480,600,360][i])<=1));
    await page.locator('.uhr-karte').nth(2).waitFor();
    await page.evaluate(()=>window.__R3__.timer.sprung(180000));
    await page.waitForTimeout(800);
    assert.equal(await page.locator('.uhr-band svg').count(),3);
    assert.equal(await page.locator('.uhr-aktiv .sand-oben').count(),3);
    await page.screenshot({path:`${dir}/${width}.png`});
    // Lead 020: Seit 021 liegt das Buch kleiner auf dem Hüttentisch; auf dem Handy passen nicht mehr alle Uhren ohne Scrollen.
    // Regel: Liegt eine Karte (ganz oder teilweise) unter dem Seitenende, muss der Scroll-Hinweis „weiter unten“ sichtbar sein.
    const lage = await page.locator('.uhr-aktiv .uhr-karte').evaluateAll(els=>els.map(el=>{
      const unten=el.closest('.buch-text').getBoundingClientRect().bottom, r=el.getBoundingClientRect();
      return {oben:Math.round(unten-r.top), unten:Math.round(unten-r.bottom)};
    }));
    // Eine am Rand teilweise sichtbare Karte ist bei einer scrollbaren Seite normal (weicher Fade) – Pflicht ist dann der Hinweis.
    if (lage.some(k=>k.unten<14)) assert.ok(await page.locator('.buch-mehr, .buch-weiter-unten, [class*=mehr]').filter({hasText:'weiter unten'}).count(), 'Scroll-Hinweis fehlt');
    const sound = page.locator('.ton-feld button');
    if (width === 390) await sound.tap(); else await sound.click();
    const music = page.locator('#ton-menue input').last();
    assert.equal(await music.isChecked(),false);
    assert.equal(await page.locator('.ton-feld audio').count(),0);
    await music.check();
    await page.waitForFunction(()=>{
      const a = document.querySelector('.ton-feld audio');
      return a?.loop && a.currentTime > .1;
    },null,{timeout:5000});
    await music.uncheck();
    await sound.click();
    await page.evaluate(()=>window.__R3__.timer.sprung(182000));
    const alarm = page.locator('#leiste .uhr-alarm');
    await page.waitForFunction(()=>window.__R3__.timer.alle().some(t=>t.fertig));
    await alarm.waitFor({timeout:3000});
    assert.equal(await alarm.evaluate(el=>getComputedStyle(el).backgroundColor===getComputedStyle(document.querySelector('.uhr-aus')).backgroundColor),true);
    const fertig = await page.evaluate(()=>window.__R3__.timer.fertigEreignisse);
    assert.equal(fertig,1);
    await page.waitForFunction(async()=>{
      const reg=await navigator.serviceWorker.ready;
      return (await reg.getNotifications()).some(n=>n.title.includes('5 min'));
    },null,{timeout:5000});
    await page.screenshot({path:`${dir}/${width}-alarm.png`});
    await page.locator('.uhr-aus').click();
    await alarm.waitFor({state:'detached'});
    await page.evaluate(()=>{location.hash='#/einkauf';});
    await page.waitForTimeout(800);
    const band = page.locator('.uhr-band a');
    assert.equal(await band.count(),2);
    await page.screenshot({path:`${dir}/${width}-leiste.png`});
    if (width===390) await band.first().tap(); else await band.first().click();
    await page.waitForURL('**/#/timer');
    await page.waitForTimeout(800);
    // Lead 020: Seit 021 (B3) leitet #/rezept/<id>/timer auf die Doppelseite um; die Rezept-Eieruhren-Seite entfällt.
    // Ihr Nachfolger ist der Ablauf in der Zubereitung (Auftrag 023, tests/ablauf.mjs). Block nur, solange .uhr-schritte existiert.
    let spalten = null, folge = null;
    await page.goto(server.url+'#/rezept/vanillekipferl/timer');
    await page.waitForTimeout(1200);
    if (await page.locator('.uhr-schritte').count()) {
      await page.locator('.uhr-schritte').first().waitFor();
      await page.waitForTimeout(800);
      spalten = await page.locator('.uhr-schritte').first().evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
      assert.equal(spalten,width>=700 ? 2 : 1);
      await page.screenshot({path:`${dir}/${width}-rezept.png`});
      assert.equal(await page.locator('.uhr-legende b').innerText(),'Gesamt 81 min');
      await page.evaluate(()=>{
        const u=window.__R3__.timer;
        for(const t of u.alle()) u.stopp(t.id);
        u.sprung(-362000);
      });
      await page.locator('.uhr-elf button').tap();
      await page.waitForFunction(()=>window.__R3__.timer.alle().length===1);
      await page.reload();
      await page.waitForFunction(()=>window.__R3__?.timer);
      folge = await page.evaluate(()=>{
        const u=window.__R3__.timer;
        const id=u.alle()[0].id;
        u.pause(id);
        u.sprung(900000);
        u.plus(id,1);
        u.weiter(id);
        u.sprung(600000);
        const vor=u.alle().length;
        u.sprung(61000);
        const jetzt=u.alle().filter(t=>!t.fertig);
        u.sprung(3600000);
        return [vor,jetzt[0].dauerMs/60000,u.alle().filter(t=>t.fertig).length,u.alle().at(-1).dauerMs/60000];
      });
      assert.deepEqual(folge,[1,45,3,11]);
    }
    result.push({width,times,fertig,musik:true,leiste:true,spalten,benachrichtigt:true,lage,folge});
    await page.close();
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({result,errors}));
} finally { await browser.close(); server?.stop(); }
