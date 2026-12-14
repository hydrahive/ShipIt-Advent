import assert from 'node:assert/strict';
import { writeFile, mkdir } from 'node:fs/promises';
import { launch, preview } from './tools/browser.mjs';

const qa = '../_work/qa/r3-fx-draussen';
const muster = `<style>
#probe {position:fixed;inset:0;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 40%,var(--gruen),var(--gruen-dunkel));color:var(--schwarz);overflow:auto}
#probe article {background:var(--weiss);padding:clamp(16px,4vw,48px);width:min(78vw,580px);box-shadow:0 12px 40px #0006; margin:40px auto 174px}
#probe header,#probe footer {display:flex;align-items:center;justify-content:space-between;gap:12px}
#probe header {font:700 1.6rem var(--hand);color:var(--gruen)}
#probe h1 {margin:.3em 0;font-size:clamp(1.7rem,8vw,3.8rem)}
#probe input {width:100%;margin:4px 0 12px} #probe footer {margin-top:24px}
#probe .zettel {margin:24px 0}
</style><main id="probe"><article class="zuckerstange">
<header><span class="kritzel">Aus der Elfenwerkstatt</span><span class="siegel">★</span></header>
<h1 class="zuckerguss">Weihnachtsbäckerei</h1>
<label>Was backen wir heute?<input type="search" value="Zimtsterne"></label>
<button class="chip" aria-label="Vegan" aria-pressed="true">Vegan</button>
<button class="chip" aria-label="Ohne Milch" aria-pressed="false">Ohne Milch</button>
<aside class="zettel">Die Sterne erst ausstechen, wenn der Teig schön kühl ist. Dann behalten sie ihre Spitzen!</aside>
<footer><span class="stempel">Elfen-geprüft</span><button aria-label="Zum Rezept" class="knopf">Zum Rezept ›</button></footer>
</article></main>`;
await mkdir(qa,{recursive:true});
const host = await preview();
const fehler = [], messungen = [];
let browser;
try {
  browser = await launch({gpu:true});
  for (const [name,width,height,hasTouch] of [['handy',390,844,true],['tablet',820,1180,true],['desktop',1440,900,false]]) {
    const page = await browser.newPage({viewport:{width,height},hasTouch});
    page.setDefaultTimeout(15000);
    page.on('pageerror', e => fehler.push(e.message));
    page.on('console', m => { if (m.type()==='error') fehler.push(m.location().url+': '+m.text()); });
    page.on('response', r => { if (r.status()>=400) fehler.push(r.url()); });
    await page.goto(host.url+'#/');
    await page.waitForFunction(()=>window.__R3__?.deko?.messung().frames>=10);
    const gpu = await page.evaluate(()=>{
      const gl=document.createElement('canvas').getContext('webgl');
      return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
    });
    assert.doesNotMatch(gpu,/swiftshader|llvmpipe/i);
    await page.evaluate(()=>Promise.all([...document.querySelectorAll('.puppe img')].map(img=>img.decode())));
    async function scheibe(typ) {
      await page.waitForFunction(()=>window.__R3__?.huette?.anker()?.fenster && window.__R3__.deko.messung().frames>=10);
      const pruefung=await page.evaluate(()=>{
        const {huette,deko}=window.__R3__;
        const [x,y,w,h]=huette.anker().fenster;
        const c=document.querySelector('#fensterschnee');
        const r=c.getBoundingClientRect();
        const rgba=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        let innen=0, aussen=0;
        for(let i=3;i<rgba.length;i+=4) {
          if(!rgba[i]) continue;
          const px=r.left+(i>>2)%c.width, py=r.top+Math.floor((i>>2)/c.width);
          if(px<x || py<y || px+1>x+w || py+1>y+h) aussen++;
          else if(py<r.bottom-6) innen++;
        }
        return {typ:huette.messung().typ,innen,aussen,anker:[x,y,w,h],raster:[r.left,r.top,r.width,r.height],
          begrenzt:r.left>=x && r.top>=y && r.right<=x+w && r.bottom<=y+h && r.width===c.width && r.height===c.height,
          hauben:Object.keys(deko.messung().hauben)};
      });
      assert.equal(pruefung.typ,typ);
      assert(pruefung.begrenzt && pruefung.innen>0 && pruefung.aussen===0,JSON.stringify(pruefung));
      assert.deepEqual(pruefung.hauben,['fenster']);
      return pruefung;
    }
    await page.waitForFunction(()=>window.__R3__.huette.fps()>0);
    const einband=await scheibe('3d');
    const wetter=await page.evaluate(()=>{
      const d=window.__R3__.deko, vorher=d.messung();
      d.zeitraffer(60);
      const nachher=d.messung();
      d.zeitraffer(90,false);
      return {vorher,nachher,tau:d.messung().hauben.fenster};
    });
    assert(wetter.nachher.hauben.fenster>wetter.vorher.hauben.fenster);
    assert(wetter.nachher.hauben.fenster<=5 && wetter.tau<wetter.nachher.hauben.fenster);
    assert(wetter.nachher.boeen>=4);
    await page.waitForFunction(()=>window.__R3__.deko.messung().frames>=60);
    const lauf=await page.evaluate(()=>window.__R3__.deko.messung());
    assert(lauf.ms<=1,JSON.stringify(lauf));
    async function kopf() {
      const fehler = await page.evaluate(()=>{
        const box = s=>document.querySelector(s).getBoundingClientRect();
        const kreuz = (a,b)=>a.width && b.width && a.left<b.right && a.right>b.left && a.top<b.bottom && a.bottom>b.top;
        const menue = box('.buch-menue'), draht = box('.kette'), band = box('#leiste');
        if (kreuz(menue,draht)||kreuz(menue,band)||kreuz(draht,band)) return {menue,draht,band};
        const rest = [...document.querySelectorAll('#leiste > *')].map(el=>el.getBoundingClientRect());
        for (const a of rest) {
          if (a.right>innerWidth || kreuz(a,menue) || kreuz(a,draht) || rest.some(b=>a!==b && kreuz(a,b))) return 'Bedienelemente';
        }
        if (box('.elf-tipp').left-box('.elf-rad').right<8) return 'Zahnrad';
        for (const seite of document.querySelectorAll('.buch-papier')) {
          const rand = seite.querySelectorAll(':scope > :is(.rand-0,.rand-1,.elf-rand)');
          if (rand.length<2 || rand.length>3) return 'Rand fehlt';
          for (const el of rand) for (const text of seite.querySelectorAll(':scope > :is(a,small,.buch-text,.buch-mehr)')) {
            if (kreuz(el.getBoundingClientRect(),text.getBoundingClientRect())) return [el.className,text.className,el.getBoundingClientRect(),text.getBoundingClientRect()];
          }
        }
      });
      assert(!fehler,JSON.stringify({name,fehler}));
    }
    const elf = page.locator('.elf-tipp');
    const druck = l => hasTouch ? l.tap() : l.click();
    const blase = page.locator('.elf-blase');
    const sprueche = [];
    for (const ziel of ['einband','inhalt','suche']) {
      await page.evaluate(z => location.hash = z==='einband' ? '/' : '/'+z, ziel);
      await page.waitForSelector(`[data-hash="#/${ziel==='einband'?'':ziel}"]`);
      await page.locator('.buch-lage').waitFor({state:'detached'});
      assert(await blase.isHidden());
      await kopf();
      if(ziel==='inhalt') {
        await page.waitForTimeout(5000);
        const {anker:[x,y,w,h]}=await scheibe('3d');
        await page.screenshot({path:`${qa}/${name}-inhalt-5s.png`});
        await page.screenshot({path:`${qa}/${name}-fenster.png`,clip:{x,y,width:w,height:h}});
      }
      await druck(elf);
      await blase.waitFor();
      sprueche.push(await blase.locator('output').innerText());
      const konflikt = await page.evaluate(async () => {
        await document.querySelector('#elf img').decode();
        await document.fonts.ready;
        const box = s => document.querySelector(s).getBoundingClientRect();
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        const b = box('.elf-blase'), f = box('#elf img');
        if (innerWidth<600 && (b.width>innerWidth*.7 || b.bottom>f.top)) return 'Handy';
        for (const r of [b,f,box('.elf-rad')]) {
          if (r.left<0 || r.top<0 || r.right>innerWidth || r.bottom>innerHeight) return 'Rand';
          for (const el of document.querySelectorAll('.buch-fuss,.buch-papier>small,.buch-papier,.buch-einband,#buch-reiter a')) {
            const q = el.getBoundingClientRect();
            if (r.left<q.right && q.left<r.right && r.top<q.bottom && q.top<r.bottom) return [el.outerHTML.slice(0,60),q.toJSON(),r.toJSON()];
          }
        }
        const m = box('.buch-menue');
        for (const licht of document.querySelectorAll('.kette button')) {
          const l = licht.getBoundingClientRect();
          if (l.width && l.left<m.right && l.right>m.left && l.bottom>m.top) return 'Menü';
        }
      });
      assert(!konflikt,JSON.stringify({name,ziel,konflikt}));
      if (ziel!=='einband') {
        assert(await page.locator('.buch-fuss').isVisible());
        assert(await page.locator('.buch-papier>small').first().isVisible());
      }
      await page.screenshot({path:`${qa}/${name}-${ziel}.png`});
      await druck(blase.locator('button'));
      assert(await blase.isHidden());
    }
    assert.equal(sprueche[0],'Schlag mich auf!');
    assert.equal(sprueche[2],'Ich siebe die Rezepte für dich!');
    await druck(elf);
    await druck(page.locator('.kette button').first());
    assert(await blase.isHidden());
    const kontrast = await page.evaluate(() => {
      function luminanz(rgb) {
        const [r,g,b] = rgb.match(/\d+/g).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
        return .2126*r+.7152*g+.0722*b;
      }
      const farbe = (s,k)=>luminanz(getComputedStyle(document.querySelector(s))[k]);
      return (farbe('.elf-blase','backgroundColor')+.05)/(farbe('#elf output','color')+.05);
    });
    assert(kontrast>=4.5);
    if (name==='handy') {
      await druck(elf);
      await blase.waitFor();
      // Blase schließt nach 4,8 s (src/deko/index.ts); 5,0 s Puffer war unter Last zu knapp (Lead 008).
      await blase.waitFor({state:'hidden',timeout:9000});
    }
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(()=>{
      window.faltung = false;
      new MutationObserver(()=>{ if(document.querySelector('.buch-streifen')) window.faltung=true; })
        .observe(document.querySelector('#app'),{subtree:true,childList:true});
    });
    await druck(page.locator('.buch-fuss button').last());
    await page.waitForURL(/#\/rezept\//);
    assert.equal(await page.evaluate(()=>window.faltung),false);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(host.url+'?kopf#/timer');
    await page.waitForSelector('.uhr-form');
    await page.evaluate(()=>window.__R3__.planer.inKorb('vanillekipferl'));
    await page.waitForSelector('.puppe[data-aktion=freude]');
    await druck(page.getByLabel('Timer starten',{exact:true}));
    await page.waitForSelector('.uhr-band a');
    await page.waitForSelector('#leiste-korb');
    await kopf();
    await page.screenshot({path:`${qa}/${name}-kopf.png`});
    await page.goto(host.url+'?felder#/backplan');
    await page.waitForSelector('.pl-felder input');
    await kopf();
    assert(await page.evaluate(()=>[...document.querySelectorAll('.pl-felder input,.pl-felder select')]
      .every(el=>getComputedStyle(el).borderBottomStyle==='double' && el.clientHeight>=40)));
    await page.screenshot({path:`${qa}/${name}-felder.png`});
    await page.goto(host.url+'?muster');
    await elf.waitFor();
    await page.evaluate(html=>{
      document.querySelector('#app').hidden=true;
      document.body.insertAdjacentHTML('afterbegin',html);
    },muster);
    await druck(elf);
    await page.locator('#elf output').waitFor();
    const fonts = await page.evaluate(async()=>{
      await document.querySelector('#elf img').decode();
      await document.fonts.ready;
      return [...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family);
    });
    for (const font of ['Lora','Caveat','Mountains of Christmas']) assert(fonts.includes(font),String(fonts));
    assert.equal(await page.locator('#deko button:not([aria-label]),#elf button:not([aria-label])').count(),0);
    assert(await page.evaluate(()=>{
      const box = s => document.querySelector(s).getBoundingClientRect();
      const title = document.querySelector('#probe h1');
      return title.scrollWidth <= title.clientWidth && box('#probe footer').bottom < box('#elf output').top
        && box('#elf output').bottom < box('#elf .elf-rad').top;
    }));
    await page.screenshot({path:`${qa}/${name}.png`});
    if (!hasTouch) {
      const index = await (await fetch(host.url)).text();
      await writeFile(`${qa}/muster.html`,index.replace('<head>',`<head><base href="${host.url}">`).replace('</body>',muster+'</body>'));
    }
    const pfade = await page.evaluate(()=>{
      const tafel = document.querySelector('#probe article');
      tafel.replaceChildren();
      const namen='gluten krebstiere ei fisch erdnuss soja milch nuesse sellerie senf sesam sulfite lupine weichtiere laktose fruktose sorbit histamin vegan vegetarisch diabetes'.split(' ');
      return namen.map(n=>{
        const el=window.__R3__.deko.plakette(n,n==='ei'?'🥚 Ei':n==='laktose'?'[L] Laktose':n);
        tafel.append(el);
        if (el.textContent.includes('[')||el.textContent.includes('🥚')||el.querySelector('svg').getBoundingClientRect().width!==20) throw Error(n);
        return el.querySelector('path').getAttribute('d');
      });
    });
    assert.equal(new Set(pfade).size,21);
    await page.screenshot({path:`${qa}/${name}-plaketten.png`});
    const first = await page.locator('#elf output').textContent();
    await druck(elf);
    assert.notEqual(await page.locator('#elf output').textContent(), first);
    await druck(page.locator('.kette button').first());
    await page.evaluate(()=>location.hash='/inhalt');
    await page.locator('.staub').first().waitFor({state:'attached'});

    messungen.push({name,hasTouch,sprueche,kontrast,gpu,fonts,frames:lauf.frames,ms:lauf.ms,einband,aufbau:wetter.nachher.hauben.fenster,tau:wetter.tau,abtrag:lauf.abtrag,partikel:lauf.anzahl});
    await druck(page.locator('.elf-rad'));
    await page.getByLabel('Schnee aus').check();
    await page.reload();
    await page.waitForSelector('#fensterschnee',{state:'attached'});
    assert(await page.locator('#fensterschnee').isHidden());
    await page.evaluate(()=>window.__R3__.deko.schnee(true));
    await page.locator('#fensterschnee').waitFor();
    await druck(page.locator('.elf-rad'));
    const ruhig = page.getByLabel('Weniger Bewegung');
    await ruhig.check();
    await page.reload();
    await page.waitForSelector('html[data-ruhe]');
    await druck(page.locator('.elf-rad'));
    await ruhig.uncheck();
    await page.locator('#fensterschnee').waitFor();
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('#fensterschnee').waitFor({state:'hidden'});
    const vor = await page.evaluate(()=>window.__R3__.deko.messung().frames);
    await page.evaluate(()=>location.hash='/');
    await page.waitForTimeout(200);
    assert.equal(await page.locator('.staub').count(),0);
    assert.equal(await page.evaluate(()=>window.__R3__.deko.messung().frames),vor);
    assert.equal(await page.evaluate(()=>document.getAnimations().filter(a=>a.effect?.target?.closest('#elf,#deko')).length),0);
    assert.equal(await page.locator('.elf-kopf').evaluate(el=>getComputedStyle(el).transform),'none');
    await page.focus('.elf-tipp');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle),'solid');
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(host.url+'?huette=bild#/inhalt');
    await page.waitForFunction(()=>window.__R3__?.huette?.messung().foto);
    const ausserhalb=await page.evaluate(()=>{
      const [x,y,w,h]=window.__R3__.huette.anker().fenster;
      return x+w<=0 || y+h<=0 || x>=innerWidth || y>=innerHeight;
    });
    // Bei mittigem Cover kann das gesamte Fenster oberhalb des Tablets liegen.
    if(ausserhalb) assert(await page.locator('#fensterschnee').isHidden());
    else await scheibe('bild');
    if(name==='handy') {
      await page.setViewportSize({width:844,height:390});
      await page.waitForFunction(()=>window.__R3__.huette.messung().format==='quer' && document.querySelector('#huette img')?.src.includes('/quer/'));
      await page.waitForTimeout(250);
      await scheibe('bild');
    }
    await page.close();
  }
  assert.deepEqual(fehler,[]);
  console.log(JSON.stringify({messungen,fehler}));
} finally { await browser?.close(); host.stop(); }
