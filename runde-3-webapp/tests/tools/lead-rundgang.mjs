// Lead-Rundgang auf GPU (R-GPU): Bilder von Kernseiten auf Handy und Desktop. Aufruf unter mit-sperre.sh:
//   SHIPIT_PORT=182xx node tests/tools/lead-rundgang.mjs <ausgabeordner>
import { launch, preview } from './browser.mjs';
import { mkdirSync } from 'node:fs';
const out = process.argv[2] ?? '../_work/qa/r3-rundgang'; mkdirSync(out, { recursive: true });
const srv = await preview(); const browser = await launch({ gpu: true }); const fehler = [];
const seiten = (process.env.SEITEN ?? '#/,#/inhalt,#/suche,#/rezept/zimtsterne/timer,#/timer').split(',');
try {
  for (const [name, vp, touch] of [['handy', { width: 390, height: 844 }, true], ['desktop', { width: 1440, height: 900 }, false]]) {
    const page = await browser.newPage({ viewport: vp, hasTouch: touch, isMobile: touch });
    page.on('console', m => { if (m.type() === 'error') fehler.push(name + ': ' + m.text()); });
    page.on('pageerror', e => fehler.push(name + ': ' + e.message));
    page.on('response', r => { if (r.status() >= 400) fehler.push(name + ': ' + r.status() + ' ' + r.url()); });
    for (const s of seiten) {
      await page.goto(srv.url + s); await page.waitForTimeout(Number(process.env.WARTE ?? 1600));
      await page.screenshot({ path: `${out}/${name}-${s.replace(/[#/]+/g, '_').replace(/^_|_$/g, '') || 'einband'}.png` });
    }
    await page.close();
  }
  console.log(JSON.stringify({ ok: fehler.length === 0, fehler }));
} finally { await browser.close(); srv.stop(); }
