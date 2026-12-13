import assert from 'node:assert/strict';
import { launch, preview } from './tools/browser.mjs';

const server = await preview();
const fehler = [], geraete = [];
let browser;
try {
  browser = await launch({gpu:true});
  for (const [name,width,height] of [['Handy',390,844],['Tablet',820,1180],['Desktop',1440,900]]) {
    const page = await browser.newPage({viewport:{width,height}, hasTouch:true});
    page.setDefaultTimeout(7500);
    page.on('pageerror', e=>fehler.push(e.message));
    page.on('console', m=>{ if(m.type()==='error') fehler.push([m.location().url,m.text()]); });
    // Abbrüche durch goto/reload sind kein Fehler (Lead 005); echte Fehler bleiben (404 → response-Prüfung, DNS …).
    page.on('requestfailed', r=>{ if(!/ERR_ABORTED/.test(r.failure()?.errorText??'')) fehler.push(r.url()+' '+r.failure()?.errorText); });
    page.on('response', r=>{ if(r.status()>=400) fehler.push(r.url()); });
    await page.addInitScript(()=>{
      const Original = window.Audio;
      window.Audio = class extends Original {
        constructor(...args) {
          super(...args);
          this.addEventListener('playing',()=>{if(this.currentSrc.endsWith('/hohoho.mp3') && !this.muted && this.volume>0) window.ho=true;});
        }
      };
    });
    await page.goto(server.url);
    const bild = async datei=>page.screenshot({path:`../_work/qa/r3-world-egg/${datei}.png`});
    const tap = q=>page.locator(q).tap();
    const text = q=>page.locator(q).innerText();
    const cdp = await page.context().newCDPSession(page);
    async function wisch(dx,dy) {
      for(const [type,t] of [['touchStart',0],['touchMove',.5],['touchMove',1],['touchEnd',null]]) {
        await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:t===null?[]:[{x:190+dx*t,y:420+dy*t}]});
      }
    }
    assert.equal(await page.locator('#egg-sterne').count(),0);
    if(name==='Desktop') {
      for(const key of ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','B','a']) await page.keyboard.press(key);
    } else {
      for(const [x,y] of [[0,-90],[0,-90],[0,90],[0,90],[-90,0],[90,0],[-90,0],[90,0]]) await wisch(x,y);
      await tap('#egg-sterne [aria-label=B]');
      await tap('#egg-sterne [aria-label=A]');
    }
    assert.equal(await text('.egg-nikolaus strong'),'Ho ho ho!');
    await page.waitForFunction(()=>window.ho && document.querySelector('.egg-nikolaus img')?.naturalWidth);
    await page.waitForTimeout(850);
    if(name!=='Tablet') await bild(`Nikolaus-${name}`);
    await page.waitForFunction(()=>document.querySelector('#egg-keks img')?.naturalWidth);
    await page.waitForTimeout(550);
    assert.equal(await page.locator('.egg-laden button').count(),6);
    assert(await page.locator('.egg-spiel').evaluate(e=>e.scrollWidth<=e.clientWidth));
    const pos = await page.locator('#egg-keks').boundingBox();
    for(let i=0;i<50;i++) await page.touchscreen.tap(pos.x+pos.width/2,pos.y+pos.height/2);
    assert.equal(await text('#egg-zahl'),'50');
    await tap('.egg-laden button:first-of-type');
    assert.match(await text('#egg-rate'),/^1 pro Sekunde/);
    assert.match(await text('.egg-laden button:first-of-type b'),/12/);
    await page.waitForTimeout(900);
    await bild(`Klicker-${name}`);
    await page.evaluate(()=>window.__R3__.egg.gold());
    if(name==='Handy') await bild('Gold');
    await tap('#egg-gold');
    assert(Number(await text('#egg-zahl'))>=200);
    await tap('.egg-extras button:first-of-type');
    assert.match(await text('#egg-rate'),/\+2 je Klick/);
    if(name==='Desktop') await page.keyboard.press('Escape'); else await tap('.egg-zu');
    await page.locator('#egg').waitFor({state:'hidden'});
    if(name==='Handy') {
      await page.goto(server.url+'#/impressum');
      await page.reload();
      // Rätselzettel steckt im Impressum des Kochbuchs (src/book); vor dessen Merge nicht prüfbar (Lead 005).
      if (await page.locator('#raetselzettel').count()) assert.match(await text('#raetselzettel'),/B und A/);
      // Neun Stunden Abwesenheit: nur acht Stunden zur halben Rate.
      await page.clock.setFixedTime(new Date(Date.now()+9*3600000));
      await page.evaluate(()=>window.__R3__.egg.ausloesen());
      assert.match(await text('#egg-rate'),/^1 pro Sekunde · \+2/);
      const offline = Number((await text('#egg-zahl')).replaceAll('.',''));
      assert(offline >= 14565 && offline < 14580, `Offline-Stand: ${offline}`);
      assert.match(await text('#egg [role=status]'),/14\.400/);
    }
    geraete.push(`${width}x${height}`);
    await page.close();
  }
  assert.deepEqual(fehler,[]);
  console.log(JSON.stringify({egg:true,geraete,hasTouch:true,ho:true,klicks:50,rate:1,gold:true,offline:14400,reload:true,esc:true,fehler}));
} finally { await browser?.close(); server.stop(); }
