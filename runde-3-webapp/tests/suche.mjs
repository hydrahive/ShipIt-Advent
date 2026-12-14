import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { launch, preview } from './tools/browser.mjs';
import { REZEPTE, passt, suche, HINWEIS, ALLERGEN_NAMEN, UNVERTRAEGLICH_NAMEN } from '../src/data/index.ts';

const gpu = process.argv.includes('--gpu');
const bilder = '../_work/qa/r3-npc-suche';
const helfer = gpu ? await import(process.env.SHIPIT_GPU_PAGE ?? '../../runde-1-diorama/tests/tools/gpu-page.mjs') : null;
if (gpu) await mkdir(bilder,{recursive:true});
const server = await preview();
const fehler = [], geraete = [];
let browser;
try {
  browser = await launch({gpu});
  for (const [name,width,height] of [['handy',390,844],['tablet',820,1180],['desktop',1440,900]]) {
    const page = await browser.newPage({viewport:{width,height},hasTouch:true});
    page.setDefaultTimeout(6000);
    page.on('console',m=>{ if (m.type()==='error') fehler.push(m.text()); });
    page.on('pageerror',e=>fehler.push(e.message));
    if (gpu) await helfer.watchGpuPage(page);
    await page.goto(server.url+'#/suche');
    const seite = page.locator('.rezeptsuche:visible').first();
    await seite.waitFor();
    if (gpu) {
      // Die reine DOM-Seite hat keinen eigenen WebGL-Kontext.
      await page.evaluate(()=>document.createElement('canvas').getContext('webgl2') !== null);
      await helfer.waitForGpuPage(page);
      const renderer = await page.evaluate(()=>{
        const gl = window.__gpuPage.contexts[0];
        return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
      });
      assert.doesNotMatch(renderer,/swiftshader|llvmpipe/i);
      console.error(renderer);
    }
    const foto = async suffix => {
      assert.ok(await seite.evaluate(el=>el.scrollWidth <= el.clientWidth+1));
      if (gpu) {
        await page.evaluate(()=>document.fonts.ready);
        await page.locator('#elf output').waitFor({state:'hidden',timeout:8000});
        await page.screenshot({path:`${bilder}/${name}-${suffix}.png`});
      }
    };
    const feld = seite.locator('input[type=search]');
    const auf = seite.locator('.suchkopf button');
    const chip = key=>seite.locator(`[data-filter="${key}"]`);
    const karten = seite.locator('.suchkarte');
    const pruefen = async profil => {
      const ids = REZEPTE.filter(r=>passt(r,{text:'',ohne:[],vegan:false,vegetarisch:false,diabetes:false,...profil})).map(r=>r.id);
      assert.deepEqual(await karten.evaluateAll(alle=>alle.map(a=>a.dataset.rezept)),ids);
      assert.deepEqual(await page.evaluate(()=>window.__R3__.suche.treffer()),ids);
      assert.equal(await seite.getByRole('status').textContent(),ids.length===1?'1 Rezept passt':`${ids.length} Rezepte passen`);
      return ids.length;
    };
    await pruefen({});
    await feld.tap(); await feld.fill('zimt');
    await page.waitForFunction(()=>document.querySelector('.suchkarte')?.dataset.rezept==='zimtsterne');
    await feld.fill('lebkuhen');
    await seite.locator('[data-rezept=elisenlebkuchen]').waitFor();
    await seite.locator('.suchreset').tap();
    await auf.tap();
    for (const key of Object.keys({...ALLERGEN_NAMEN,...UNVERTRAEGLICH_NAMEN})) assert.equal(await chip(key).count(),1);
    await chip("getraenke").tap(); await pruefen({kategorie:"getraenke"}); await chip("getraenke").tap();
    await chip("laktose").tap(); await pruefen({ohne:["laktose"]}); await chip("laktose").tap();
    await chip('vegetarisch').tap(); await pruefen({vegetarisch:true}); await chip('vegetarisch').tap();
    await chip('diabetes').tap();
    const diabetes = await pruefen({diabetes:true});
    assert.equal(await seite.locator('.zettel').innerText(),HINWEIS);
    assert.equal(await seite.locator('.suchwerte').count(),diabetes);
    for (const wert of await seite.locator('.suchwerte').allTextContents()) assert.match(wert,/g KH .* BE .* KE/);
    await chip('diabetes').tap();
    await chip('vegan').tap();
    await foto('filter');
    await chip('nuesse').tap();
    const vegan = await pruefen({vegan:true,ohne:['nuesse']});
    await seite.locator('.suchpanel .knopf').tap();
    await foto('treffer');
    await feld.fill('hafer');
    // Lead 028: Sollzahl aus den Daten statt fester Grenze (<3 galt bei 27 Rezepten; jetzt 118, mehrere Haferrezepte).
    const hafer = suche('hafer').filter(r=>passt(r,{text:'',ohne:['nuesse'],vegan:true,vegetarisch:false,diabetes:false})).length;
    await page.waitForFunction(n=>window.__R3__.suche.treffer().length===n,hafer);
    await page.reload();
    await feld.waitFor();
    assert.equal(await feld.inputValue(),'');
    await pruefen({vegan:true,ohne:['nuesse']});
    await seite.locator('.suchaktiv').filter({hasText:'Nüsse'}).tap();
    await pruefen({vegan:true});
    await feld.fill('lachs');
    await seite.locator('.suchleer button').tap();
    assert.equal(await karten.first().getAttribute('data-rezept'),'lachs-kraeuterkruste');
    await karten.first().tap();
    await page.waitForURL('**/#/rezept/lachs-kraeuterkruste/zutaten');
    geraete.push({name,width,height,diabetes,veganOhneNuesse:vegan});
    await page.close();
  }
  assert.deepEqual(fehler,[]);
  console.log(JSON.stringify({gpu,hasTouch:true,geraete,fehler}));
} finally {
  await browser?.close();
  server.stop();
}
