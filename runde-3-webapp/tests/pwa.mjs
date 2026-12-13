import assert from 'node:assert/strict';
import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import { launch, preview } from './tools/browser.mjs';

// Nur für die Vorschau exakt wie unter Pages einhängen. Keine vorhandene Ausgabe überschreiben.
const unterordner = 'ShipIt-Advent/runde-3/';
const dateien = await readdir('dist');
await mkdir('dist/ShipIt-Advent');
let server, browser;
try {
  for (const f of dateien) await cp(`dist/${f}`, `dist/${unterordner}${f}`, {recursive:true});
  server = await preview();
  const url = server.url + unterordner;
  browser = await launch();
  const context = await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
  await page.goto(url);
  await page.waitForFunction(()=>navigator.serviceWorker.controller, null, {timeout:10000});
  const scope = await page.evaluate(async()=> (await navigator.serviceWorker.ready).scope);
  assert.equal(scope,url);
  for (const r of [1,2]) assert.equal(await page.evaluate(async r=>!!await navigator.serviceWorker.getRegistration(`../runde-${r}/`),r),false);
  const manifest = await page.evaluate(async()=> (await fetch(document.querySelector('link[rel=manifest]').href)).json());
  assert.deepEqual([manifest.name,manifest.short_name,manifest.lang,manifest.start_url,manifest.scope,manifest.display,manifest.theme_color,manifest.background_color],
    ['Die Weihnachtsbäckerei','Bäckerei','de','./','./','standalone','#b3122e','#0f3d22']);
  assert.deepEqual(manifest.icons.map(i=>i.sizes),['192x192','512x512','512x512']);
  assert.equal(manifest.icons[2].purpose,'maskable');
  const cdp = await context.newCDPSession(page);
  const icons = await page.evaluate(async icons=>Promise.all(icons.map(async i=>{
    const response = await caches.match(new URL(i.src,document.baseURI));
    if (!response) return false;
    const bitmap = await createImageBitmap(await response.blob());
    return `${bitmap.width}x${bitmap.height}`===i.sizes;
  })),manifest.icons);
  const install = await cdp.send('Page.getInstallabilityErrors');
  if (icons.every(Boolean)) assert.deepEqual(install.installabilityErrors.filter(e=>e.errorId!=='in-incognito'),[]);
  const rezept = '#/rezept/vanillekipferl/zutaten';
  const bild = '.buch-text img[src$="/vanillekipferl.webp"]';
  const foto = async()=>{
    await page.locator(bild).first().scrollIntoViewIfNeeded({timeout:5000});
    await page.waitForFunction(sel=>document.querySelector(sel)?.naturalWidth>0,bild,{timeout:5000});
    return page.locator(bild).first().evaluate(img=>img.naturalWidth);
  };
  await page.goto(url+rezept);
  const online = await foto();
  await page.waitForFunction(async()=>!!await caches.match(new URL('./bilder/rezepte/vanillekipferl.webp',document.baseURI)));
  await page.goto(url+'#/');
  await cdp.send('Network.enable');
  await cdp.send('Network.clearBrowserCache');
  await context.setOffline(true);
  assert.ok((await page.reload()).fromServiceWorker());
  await page.locator('.buch-einband').first().waitFor({timeout:5000});
  await page.goto(url+rezept);
  assert.ok((await page.reload()).fromServiceWorker());
  assert.equal(await foto(),online);
  assert.match(await page.locator('.buch-text').first().innerText(),/Vanillekipferl/i);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({scope:unterordner,nachbarn:false,offline:true,foto:online,icons,install:install.installabilityErrors,errors}));
} finally {
  await browser?.close();
  server?.stop();
  await rm('dist/ShipIt-Advent',{recursive:true});
}
