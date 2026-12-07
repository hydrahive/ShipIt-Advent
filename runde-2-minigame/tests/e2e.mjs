// T3/T9 (Logik, SwiftShader): Laden < 10 s, 0 Konsolenfehler, Päckchen per Touch-Tap öffnen, Spiel lösen, schließen, Stern.
// Start: bash tests/tools/mit-sperre.sh node tests/e2e.mjs   (vorher npm run build)
import { launch, preview } from './tools/browser.mjs';

const srv = await preview();
const browser = await launch();
const errors = [];
let ok = false;
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  const t0 = Date.now();
  await page.goto(srv.url + '?q=low');
  await page.waitForFunction(() => window.__SHIPIT_TUNE__?.renderer.info.render.calls > 0, null, { timeout: 10000 });
  const loadMs = Date.now() - t0;
  const calls = await page.evaluate(() => window.__SHIPIT_TUNE__.renderer.info.render.calls);
  // Bildschirmposition des Puzzle-Päckchens bestimmen und antippen (echter Touch-Pfad über den Picker)
  const xy = await page.evaluate(() => {
    const { world, ctx } = window.__R2__;
    const p = world.presents.find(p => p.id === 'puzzle').root.getWorldPosition(ctx.camera.position.clone());
    p.y += 0.1; p.project(ctx.camera);
    return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight };
  });
  await page.touchscreen.tap(xy.x, xy.y);
  await page.waitForFunction(() => window.__R2__.ctx.state.current === 'game', null, { timeout: 5000 });
  const solved = await page.evaluate(() => window.__R2_DEBUG__?.solve?.() ?? 'kein-debug');
  if (solved === 'kein-debug') await page.getByText('Gelöst (Platzhalter)').tap();
  await page.waitForTimeout(300);
  await page.evaluate(() => window.__R2__.close());
  await page.waitForFunction(() => window.__R2__.ctx.state.current === 'room', null, { timeout: 5000 });
  const star = await page.evaluate(() => window.__R2__.progress.done('puzzle'));
  ok = loadMs < 10000 && star && errors.length === 0;
  console.log(JSON.stringify({ ok, loadMs, calls, tap: xy, star, errors }));
} finally { await browser.close(); srv.stop(); }
process.exit(ok ? 0 : 1);
