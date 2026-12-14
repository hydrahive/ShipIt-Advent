import assert from 'node:assert/strict';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { launch, preview } from './tools/browser.mjs';

const hilfe = process.env.GPU_HELPER || '../runde-1-diorama/tests/tools/gpu-page.mjs';
const watch = existsSync(hilfe) ? await import(new URL(hilfe,`file://${process.cwd()}/`)) : null;
const server = await preview();
const fehler = [], geraete = [];
const bytes = readdirSync('dist',{recursive:true}).reduce((sum,name)=>{
  const s = statSync('dist/'+name);
  return sum+(s.isFile()?s.size:0);
},0);
const pfad = '../_work/qa/r3-world-huette3d';
let browser;
try {
  browser = await launch({gpu:true});
  for(const [name,width,height] of [['Desktop',1440,900],['Handy',390,844],['Tablet',820,1180],['TabletQuer',1180,820]]) {
    const page = await browser.newPage({viewport:{width,height},hasTouch:true});
    page.setDefaultTimeout(7500);
    page.on('pageerror',e=>fehler.push(e.message));
    page.on('console',m=>{ if(m.type()==='error') fehler.push(m.text()); });
    page.on('response',r=>{if(r.status()>=400) fehler.push(r.url());});
    page.on('requestfailed',r=>{if(!/ERR_ABORTED/.test(r.failure()?.errorText??'')) fehler.push(r.url());});
    await watch?.watchGpuPage(page);
    await page.goto(server.url);
    await page.waitForFunction(()=>window.__R3__?.huette?.anker());
    await watch?.waitForGpuPage(page);
    await page.waitForFunction(()=>window.__R3__.huette.fps()>0);
    const messung = ()=>page.evaluate(()=>window.__R3__.huette.messung());
    const daten = await page.evaluate(()=>{
      const a = window.__R3__.huette.anker();
      const gl = document.querySelector('#huette canvas').getContext('webgl2');
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const lade = [...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')];
      const summe = liste=>liste.reduce((n,r)=>n+r.encodedBodySize,0);
      return {a,stufe:window.__R3__.huette.stufe,renderer:gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL??gl.RENDERER),
        buch:['buch-x','buch-y','buch-b','flucht-y'].map(k=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--'+k))),
        gesamt:summe(lade),ohne:summe(lade.filter(r=>!r.name.includes('/bilder/') && !r.name.includes('/textures/'))),
        rezepte:lade.filter(r=>r.name.includes('/bilder/rezepte/')).length};
    });
    assert(!/SwiftShader|llvmpipe/i.test(daten.renderer),daten.renderer);
    const {a,buch,stufe,gesamt,ohne,rezepte} = daten;
    assert.equal(stufe,width>=900?'voll':'klein');
    const innen = ([x,y])=>x>=0 && y>=0 && x<=width && y<=height;
    for (const punkt of [a.kamin_licht,a.tisch_buch.mitte]) assert(innen(punkt),JSON.stringify(punkt));
    for (const key of ['feuer','ofen_glut','baum','mehl_licht']) {
      const [x,y,b,h]=a[key];
      assert(b>0 && h>0 && x+b>0 && y+h>0 && x<width && y<height,key);
    }
    assert(a.baumlichter.some(innen));
    [ ...a.tisch_buch.mitte,a.tisch_buch.breite,a.tisch_buch.flucht_y ].forEach((v,i)=>assert(Math.abs(v-buch[i])<.1));
    const fps = await page.evaluate(()=>new Promise(resolve=>{
      const h=window.__R3__.huette;
      requestAnimationFrame(start=>{
        const n=h.messung().anzahl;
        function ende(ms) {
          if(ms-start<3000) return requestAnimationFrame(ende);
          const frames=h.messung().anzahl-n;
          resolve({frames,ms:Math.round(ms-start),fps:+(frames*1000/(ms-start)).toFixed(2)});
        }
        requestAnimationFrame(ende);
      });
    }));
    if(name==='Handy') {
      assert(gesamt>0 && gesamt<2500000 && ohne<1000000);
      assert.equal(rezepte,0);
    }
    const info=await messung();
    assert.equal(info.typ,'3d',JSON.stringify(info));
    assert(info.calls>0 && info.calls<120,JSON.stringify(info));
    geraete.push({name,width,height,stufe,calls:info.calls,dreiecke:info.dreiecke,...fps,gesamt,ohne,rezepte});
    const bild = suffix=>page.screenshot({path:`${pfad}/${name}-${suffix}.png`});
    await bild('Buch');
    await page.mouse.move(20,20);
    await page.waitForFunction(()=>window.__R3__.huette.messung().x>1);
    assert(Math.abs((await messung()).x)<=8);
    // Bühnenfolge ohne die davor liegenden fremden Module; FPS oben mit kompletter App.
    const nurRaum = await page.addStyleTag({content:'body > :not(#huette,#huette-licht) { visibility:hidden !important; }'});
    await page.waitForTimeout(1400); // Parallaxe vor Sequenz zur Ruhe kommen lassen
    const start=Date.now();
    for(let i=0;i<(name.startsWith('Tablet')?1:10);i++) {
      await page.waitForTimeout(Math.max(0,start+i*550-Date.now()));
      await bild(i);
    }
    await nurRaum.evaluate(el=>el.remove());
    async function pause() {
      const vor=await messung();
      assert(!vor.aktiv);
      await page.waitForTimeout(240);
      assert.equal((await messung()).anzahl,vor.anzahl);
    }
    await page.evaluate(()=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await pause();
    await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});
    assert((await messung()).aktiv);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(()=>!window.__R3__.huette.messung().aktiv);
    await pause();
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.waitForFunction(()=>window.__R3__.huette.messung().aktiv);
    await page.evaluate(()=>document.documentElement.setAttribute('data-ruhe',''));
    await pause();
    await page.locator('.buch-knopf[href="#/inhalt"]').first().tap();
    await page.waitForURL(/#\/inhalt$/);
    if(name==='Handy') {
      await page.setViewportSize({width:844,height:390});
      await page.waitForFunction(()=>window.__R3__.huette.messung().format==='quer' &&
        (!document.querySelector('#huette img') || document.querySelector('#huette img').src.includes('/quer/')));
      await pause();
    }
    if(name==='Handy'||name==='Desktop') {
      await page.setViewportSize({width,height});
      await page.goto(server.url+'?huette=bild');
      await page.waitForFunction(()=>window.__R3__?.huette?.messung().foto);
      assert.equal((await messung()).typ,'bild');
      await page.evaluate(()=>document.fonts.ready);
      await page.waitForTimeout(1000);
      await bild('Bild');
    }
    await page.close();
  }
  assert.deepEqual(fehler,[]);
  assert(geraete.every(g=>Math.round(g.fps)>=(g.name==='Desktop'?60:30)),JSON.stringify(geraete));
  console.log(JSON.stringify({huette:true,hasTouch:true,bytes,geraete,pause:true,ruhe:true,fehler}));
} finally { await browser?.close(); server.stop(); }
