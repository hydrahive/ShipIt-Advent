import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { launch, preview } from './tools/browser.mjs';
const dir = '../_work/qa/r3-audio-timer';
await mkdir(dir, {recursive:true});
const browser = await launch({gpu:true});
const errors = [], result = [];
let server;
try {
  server = await preview();
  for (const [width,height] of [[390,844],[1440,900]]) {
    const page = await browser.newPage({viewport:{width,height}, hasTouch:width===390});
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
    await page.goto(server.url+'#/timer');
    await page.waitForFunction(()=>window.__R3__?.timer);
    const before = await page.evaluate(()=>{
      const u = window.__R3__.timer;
      u.starte('Vanillekipferl Blech 2', 4);
      u.pause(u.starte('Zimtsterne', 9));
      u.plus(u.starte('Punsch', 2), 1);
      return Date.now();
    });
    await page.reload();
    await page.waitForFunction(()=>window.__R3__?.timer);
    const times = await page.evaluate(before=>{
      const elapsed = Date.now()-before;
      return window.__R3__.timer.alle().map(t=>Math.round((t.restMs+(t.endeMs?elapsed:0))/1000));
    },before);
    assert.equal(times.length,3);
    times.forEach((s,i)=>assert.ok(Math.abs(s-[240,540,180][i])<=1));
    await page.locator('.uhr-karte').nth(2).waitFor();
    await page.evaluate(()=>window.__R3__.timer.sprung(90000));
    await page.waitForTimeout(800);
    await page.screenshot({path:`${dir}/${width}.png`});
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
    await page.evaluate(()=>window.__R3__.timer.sprung(92000));
    const alarm = page.locator('#leiste .uhr-alarm');
    await page.waitForFunction(()=>window.__R3__.timer.alle().some(t=>t.fertig));
    await alarm.waitFor({timeout:3000});
    assert.equal(await alarm.evaluate(el=>getComputedStyle(el).backgroundColor===getComputedStyle(document.querySelector('.uhr-aus')).backgroundColor),true);
    const fertig = await page.evaluate(()=>window.__R3__.timer.fertigEreignisse);
    assert.equal(fertig,1);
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
    result.push({width,times,fertig,musik:true,leiste:true});
    await page.close();
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({result,errors}));
} finally { await browser.close(); server?.stop(); }
