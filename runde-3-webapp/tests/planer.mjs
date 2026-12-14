import assert from 'node:assert/strict';
import { launch, preview } from './tools/browser.mjs';
import { REZEPTE, skaliere } from '../src/data/index.ts';

const gpu = process.env.PLANER_GPU === '1';
const server = await preview();
const fehler = [], geraete = [];
const ids = ['vanillekipferl','zimtsterne','butterplaetzchen'];
const butter = ids.flatMap((id,i)=>skaliere(REZEPTE.find(r=>r.id===id),i ? 1 : 1.25))
  .filter(a=>a.z==='butter').reduce((n,a)=>n+a.menge,0);
let browser, ende;
try {
  browser = await launch({gpu});
  for (const [name,width,height] of [['Handy',390,844],['Tablet',820,1180],['Desktop',1440,900]]) {
    const page = await browser.newPage({viewport:{width,height},hasTouch:true,permissions:['clipboard-read','clipboard-write']});
    page.setDefaultTimeout(6000);
    page.on('pageerror',e=>fehler.push(e.message));
    page.on('console',m=>{ if (m.type()==='error') fehler.push([m.location().url,m.text()]); });
    page.on('requestfailed',r=>{if(!/ERR_ABORTED/.test(r.failure()?.errorText??'')) fehler.push(r.url());});
    page.on('response',r=>{if(r.status()>=400) fehler.push(r.url());});
    const q = s=>page.locator(s);
    const tap = s=>q(s).tap();
    const bild = async art=>{
      if (!gpu) return;
      await page.evaluate(()=>document.fonts.ready);
      await q('#elf output:visible').waitFor({state:'hidden',timeout:8500});
      await page.screenshot({path:`../_work/qa/r3-world-planer2/${art}-${name}.png`,fullPage:true});
    };
    async function bereit(s) {
      await q(s).first().waitFor();
      await page.waitForFunction(()=>!window.__R3__.buch?.zustand().aktiv);
      assert(await q(s).first().evaluate(el=>el.scrollWidth<=el.clientWidth+1),`Überbreite ${s}`);
    }
    await page.goto(server.url+'#/backkorb');
    await bereit('.pl-backkorb');
    assert(await q('#leiste-korb').isHidden());
    await page.evaluate(ids=>ids.forEach(id=>window.__R3__.planer.korb.inKorb(id)),ids);
    assert.equal(await q('#leiste-korb').innerText(),'3');
    await tap('[aria-label="Mehr Vanillekipferl"]');
    assert.match(await q('.pl-menge output').first().innerText(),/50 Stück/);
    await bild('Backkorb');
    await tap('.pl-backkorb a[href="#/einkauf"]');
    await bereit('.pl-einkauf');
    assert.deepEqual(await q('[data-abteilung]').evaluateAll(els=>els.map(e=>e.dataset.abteilung)),
      ['obst-gemuese','nuesse-trockenobst','backzutaten','gewuerze','milch-kuehl']);
    assert.equal(await q('[data-z=butter] .pl-name').innerText(),`${butter} g Butter`);
    // Lead 023: seit 031 halbe Eier möglich (Vanillekipferl ×1,25) – Anzeige als Bruch, nie als Dezimalpunkt.
    assert.match(await q('[data-z=ei] .pl-name').innerText(),/^2( ½)? /);
    assert.doesNotMatch(await q('[data-z=ei] .pl-name').innerText(),/\d\.\d/);
    assert.match(await q('[data-z=vanille] .pl-name').innerText(),/^¾ TL/);
    await tap('[data-z=saft] label b');
    assert(await q('[data-z=saft] input').isChecked());
    await page.reload();
    await bereit('.pl-einkauf');
    assert(await q('[data-z=saft] input').isChecked());
    assert(await q('[data-z=saft] button').isHidden());
    assert.match(await q('[data-z=abrieb] button').getAttribute('aria-label'), /Vorrat/);
    await tap('[data-z=abrieb] button');
    assert.equal(await q('details [data-z=abrieb]').count(),1);
    assert(await q('details [data-z=abrieb]').isHidden());
    await bild('Einkauf');
    await page.evaluate(()=>{window.print=()=>window.gedruckt=true;});
    await tap('.pl-einkauf button:text-is("Drucken")');
    assert(await page.evaluate(()=>window.gedruckt));
    await page.emulateMedia({media:'print'});
    assert(await q('[data-z=butter]').isVisible());
    assert(await q('#leiste-korb').isHidden());
    assert(await q('[data-z=saft]').isHidden());
    assert(await q('[data-z=abrieb]').isHidden());
    assert(await q('[data-abteilung=obst-gemuese]').isHidden());
    assert.match(await q('.pl-druck').innerText(),/Einkaufsliste – Die Weihnachtsbäckerei · \d+\.\d+\.\d{4}/);
    assert.equal(await q('.pl-zutat:visible').count(),await q('.pl-zutat').count()-2);
    assert.match(await q('[data-z=butter] .pl-name').evaluate(el=>getComputedStyle(el,'::before').content),/☐/);
    await bild('Druck');
    await page.emulateMedia({media:'screen'});
    await tap('.pl-einkauf button:text-is("Liste teilen")');
    await page.waitForFunction(()=>document.querySelector('.pl-einkauf [role=status]').textContent.includes('kopiert'));
    const geteilt = await page.evaluate(()=>navigator.clipboard.readText());
    assert(geteilt.includes(`${butter} g Butter`) && !geteilt.includes('Hab ich'));
    await page.evaluate(()=>Object.defineProperty(navigator,'share',{value:async ({text})=>{window.geteilt=text;}}));
    await tap('.pl-einkauf button:text-is("Liste teilen")');
    assert.equal(await page.evaluate(()=>window.geteilt),geteilt);
    await tap('.pl-einkauf summary');
    await tap('details [data-z=abrieb] button');
    await tap('.pl-einkauf a[href="#/backplan"]');
    await bereit('.pl-backplan');
    await tap('[aria-label="15 Minuten früher"]');
    await q('.pl-felder input').fill('14:00');
    await q('.pl-felder input').dispatchEvent('change');
    await tap('[aria-label="15 Minuten später"]');
    assert.equal(await q('.pl-felder input').inputValue(),'14:15');
    await tap('[aria-label="15 Minuten früher"]');
    const plan = ()=>page.evaluate(()=>window.__R3__.planer.plan());
    const liste = await plan();
    assert.equal(await q('.pl-rezeptspur').count(),3);
    assert.equal(await q('.pl-spur article').count(),liste.length);
    assert.equal(await q('.pl-spur article small:text-is("läuft nebenbei")').count(),3);
    assert.equal(await q('.pl-spur article button').count(),liste.length);
    assert.equal(await q('.pl-rezeptspur [data-art=backen]').count(),7);
    assert.equal(await q('.pl-ofenspur strong').count(),3);
    async function pruefeOfen(eintraege,nr) {
      const zeiten = eintraege.filter(e=>e.ofen===nr);
      exklusiv(zeiten);
      const pixel = await q(`[data-ofen="${nr}"] [data-art]`).evaluateAll(balken=>balken.map(b=>{
        const {left,right} = b.getBoundingClientRect();
        return {left,right,art:b.dataset.art};
      }));
      assert.deepEqual(pixel.map(b=>b.art),zeiten.map(e=>e.art));
      let grad = 0;
      for(const [i,b] of pixel.entries()) {
        assert(b.right>b.left);
        // Toleranz 0,5 px: seit 021 (Buch-Perspektive per CSS-3D) entstehen Subpixel-Rundungen ≤ 0,05 px an lückenlosen Übergängen (Lead 020).
        if(i) assert(pixel[i-1].right<=b.left+.5,`Überlappung in Ofen ${nr}`);
        const e = zeiten[i];
        if(e.grad!==grad) {
          assert.equal(e.art,'heizen');
          assert.equal(e.ende-e.start,10);
          grad = e.grad;
        } else assert.equal(e.art,'backen');
      }
    }
    assert.equal(liste[0].start,840);
    assert.equal(liste.filter(e=>e.art==='backen').length,7);
    assert.equal(liste.filter(e=>e.art==='heizen' && e.ende-e.start===10).length,3);
    function exklusiv(spur) {
      assert(spur.length);
      for(let i=1;i<spur.length;i++) assert(spur[i-1].ende<=spur[i].start);
    }
    await pruefeOfen(liste,1);
    exklusiv(liste.filter(e=>e.art==='arbeit'));
    for (const id of ids) {
      const reihe = liste.filter(e=>e.rezeptId===id);
      const kalt = reihe.find(e=>e.art==='kuehlen');
      assert.equal(kalt.ende-kalt.start,id===ids[0]?45:30);
      assert(kalt.ende<=reihe.find(e=>e.art==='backen').start);
    }
    ende = Math.max(...liste.map(e=>e.ende));
    assert(ende>960 && ende<1140);
    assert.equal(await q('.pl-achse time').last().innerText(),`${Math.floor(ende/60)}:${String(ende%60).padStart(2,'0')}`);
    await bild('Backplan');
    if(name==='Handy') {
      const cdp = await page.context().newCDPSession(page);
      const box = await q('.pl-gantt').boundingBox();
      for(let i=0;i<=6;i++) await cdp.send('Input.dispatchTouchEvent',{
        type:i?'touchMove':'touchStart',touchPoints:[{x:box.x+box.width-10-25*i,y:box.y+55}]
      });
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await page.waitForFunction(()=>document.querySelector('.pl-gantt')?.scrollLeft>40);
      assert.equal(await page.evaluate(()=>location.hash),'#/backplan');
    }
    await q('.pl-gantt').evaluate(el=>el.scrollLeft=el.scrollWidth);
    await bild('Ofen');
    await q('.pl-felder select').first().selectOption('2');
    await q('.pl-felder select').last().selectOption('2');
    const doppelt = await plan();
    for (const nr of [1,2]) await pruefeOfen(doppelt,nr);
    assert.equal(doppelt.filter(e=>e.art==='backen').length,4);
    assert(Math.max(...doppelt.map(e=>e.ende))<ende);
    if (await q('.pl-spur button').count()) {
      await q('.pl-spur button').first().tap();
      await q('.uhr-band a').first().waitFor();
    }
    const jetzt = await page.evaluate(()=>new Date().toTimeString().slice(0,5));
    await q('.pl-felder input').fill(jetzt);
    await q('.pl-felder input').dispatchEvent('change');
    assert.equal(await q('.pl-spur [aria-current=step]').count(),1);
    await page.evaluate(()=>window.__R3__.planer.inKorb('christstollen'));
    const stollen = (await plan()).filter(e=>e.rezeptId==='christstollen');
    const gare = stollen.filter(e=>e.art==='ruhen');
    assert.equal(gare.length,3);
    assert(gare.every(e=>e.ende<=stollen.find(e=>e.art==='backen').start));
    await page.evaluate(()=>window.__R3__.planer.ausKorb('christstollen'));
    await tap('#leiste-korb');
    await bereit('.pl-backkorb');
    await tap('[aria-label="Vanillekipferl entfernen"]');
    assert.equal(await q('.pl-karte').count(),2);
    if(name==='Desktop') {
      await page.evaluate(()=>window.__R3__.planer.inKorb('pfeffernuesse'));
      assert.equal(await q('[data-z=saft] .pl-name').innerText(),'20 g Zitronensaft, frisch gepresst');
    }
    geraete.push(`${width}x${height}`);
    await page.close();
  }
  assert.deepEqual(fehler,[]);
  console.log(JSON.stringify({planer:true,gpu,geraete,hasTouch:true,butter,ende,fehler}));
} finally { await browser?.close(); server.stop(); }
