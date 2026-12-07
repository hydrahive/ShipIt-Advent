// npm run build; SHIPIT_PORT=18255 bash <absolute common lock script> node tests/baum-leben.mjs
// GPU: same command with --gpu <QA directory>; optional BAUM_BASIS_URL for draw-call baseline.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { launch, preview } from './tools/browser.mjs';
import { waitForGpuPage, watchGpuPage } from './tools/gpu-page.mjs';

const gpu = process.argv[2] === '--gpu';
const out = process.argv[3];
const srv = await preview(Number(process.env.SHIPIT_PORT ?? 18255));
let browser;
const errors = [];
const pageErrors = [];
try {
  browser = await launch({ gpu });
  const page = await browser.newPage({ viewport: gpu ? { width: 1280, height: 720 } : { width: 390, height: 844 },
    hasTouch: true, isMobile: !gpu });
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => pageErrors.push(e.message));
  if (gpu) await watchGpuPage(page);
  await page.goto(srv.url + (gpu ? '?q=high' : '?q=low'));
  await page.waitForFunction(() => window.__R2__?.ctx.renderer.info.render.calls > 0);
  if (gpu) await waitForGpuPage(page);
  const startupErrors = errors.splice(0);
  await page.evaluate(() => {
    const { ctx } = window.__R2__;
    window.baumTaps = [];
    ctx.events.on('room:tap', ({ id }) => window.baumTaps.push(id));
  });
  const sceneState = () => page.evaluate(() => {
    const { ctx, world } = window.__R2__;
    const { scene, camera } = ctx;
    const point = (obj, dy = 0) => {
      const p = obj.getWorldPosition(camera.position.clone());
      p.y += dy;
      p.project(camera);
      return { x: Math.round((p.x + 1) / 2 * innerWidth), y: Math.round((1 - p.y) / 2 * innerHeight) };
    };
    const balls = scene.getObjectByName('tree-ornament-balls');
    return {
      taps: window.baumTaps, room: ctx.state.current, candles: world.candles.map(c => c.lit), calls: ctx.renderer.info.render.calls,
      flame: [...scene.getObjectByName('tree-flames').geometry.getAttribute('flameState').array],
      smoke: scene.getObjectByName('tree-smoke').visible,
      c: Array.from({ length: world.candles.length }, (_, i) => point(scene.getObjectByName(`tree-candle-hit-${i + 1}`))),
      o: Array.from({ length: balls.count }, (_, i) => point(scene.getObjectByName(`tree-ornament-hit-${i + 1}`))),
    };
  });
  const tap = ({ x, y }) => page.touchscreen.tap(x, y);
  const shot = name => page.screenshot({ path: join(out, name + '.png'), timeout: 5000 });
  const idle = await sceneState();
  // Ohne Eingabe ändern sich Höhe/Biegung der Flammen; alle Kerzen bleiben an.
  await page.waitForFunction(flame => {
    const a = window.__R2__.ctx.scene.getObjectByName('tree-flames').geometry.getAttribute('flameState').array;
    return Math.abs(a[1] - flame[1]) > .02 || Math.abs(a[3] - flame[3]) > .001;
  }, idle.flame);
  const flicker = (await sceneState()).flame.slice(0, 4);
  assert.ok(idle.candles.every(Boolean));
  if (gpu) {
    assert.ok(out, 'GPU benötigt einen Ausgabeordner');
    await mkdir(out, { recursive: true });
    await shot('01-ruhe-a');
    await page.waitForTimeout(150);
    await shot('02-ruhe-b');
  }
  await tap(idle.c[0]);
  await page.waitForFunction(() => window.__R2__.ctx.scene.getObjectByName('tree-smoke').visible);
  if (gpu) {
    await page.waitForTimeout(310);
    await shot('03-kerze-aus-rauch-a');
    await page.waitForTimeout(150);
    await shot('04-kerze-aus-rauch-b');
  }
  const off = await sceneState();
  assert.equal(off.taps.at(-1), 'candle:out');
  assert.equal(off.candles[0], false);
  assert.equal(off.flame[0], 0);
  await page.evaluate(() => window.__R2__.world.candles[0].flash(500));
  await page.waitForFunction(() => window.__R2__.ctx.scene.getObjectByName('tree-flames').geometry.getAttribute('flameState').getZ(0) > .5);
  assert.equal((await sceneState()).candles[0], false);
  await tap(off.c[0]);
  const on = await sceneState();
  assert.equal(on.taps.at(-1), 'candle:on');
  assert.equal(on.candles[0], true);

  // Dekokugel in der vorderen Baumkrone, mit Abstand zu Kerzen und Geschenken.
  const ornament = on.o.map((p, i) => ({ p, i, clearance: Math.min(...on.c.concat(on.o.filter((_, n) => n !== i))
    .map(q => Math.hypot(p.x - q.x, p.y - q.y))) }))
    .filter(({ p }) => p.y > (gpu ? 175 : 320) && p.y < (gpu ? 469 : 470) && p.x > 40 && p.x < (gpu ? 670 : 350))
    .sort((a, b) => b.clearance - a.clearance)[0];
  assert.ok(ornament, 'Kugel für den Tap gefunden');
  if (gpu) await shot('05-kugel-ruhe');
  await tap(ornament.p);
  if (gpu) {
    await page.waitForTimeout(100);
    await shot('06-kugel-pendel-a');
    await page.waitForTimeout(150);
    await shot('07-kugel-pendel-b');
  }
  const nudged = await sceneState();
  assert.equal(nudged.room, 'room', `Kein Päckchen an Kugelposition ${JSON.stringify(ornament)}`);
  assert.match(nudged.taps.at(-1), /^ornament:(0\.\d\d|1\.00)$/);
  const displacement = await page.waitForFunction(({ i, p }) => {
    const { ctx } = window.__R2__;
    const v = ctx.scene.getObjectByName(`tree-ornament-hit-${i + 1}`).getWorldPosition(ctx.camera.position.clone()).project(ctx.camera);
    return Math.hypot((v.x + 1) * innerWidth / 2 - p.x, (1 - v.y) * innerHeight / 2 - p.y) > 2.5;
  }, ornament, { timeout: 1500 });
  assert.ok(displacement);
  console.log(JSON.stringify({ teil: 'L1/L2', taps: nudged.taps, aus: !off.candles[0], an: on.candles[0], simonFlashImAusZustand: true,
    flackerndOhneEingabe: [idle.flame.slice(0, 4), flicker], rauch: off.smoke, desktop: gpu, kerze: idle.c[0], kugel: ornament }));

  if (gpu) {
    assert.equal(startupErrors.filter(e => !e.includes('VALIDATE_STATUS')).length, 0, startupErrors.join('\n'));
    const info = async p => p.evaluate(() => {
      const r = window.__R2__.ctx.renderer, gl = r.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
      return { calls: r.info.render.calls, gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) };
    });
    const after = await info(page);
    assert.match(after.gpu, /AMD|Radeon|NVIDIA|Intel/i);
    assert.doesNotMatch(after.gpu, /SwiftShader|llvmpipe/i);
    await page.waitForTimeout(275);
    const clean = await shot('08-raum');
    assert.ok(clean.length > 10_000);
    let before;
    if (process.env.BAUM_BASIS_URL) {
      const base = await browser.newPage({ viewport: { width: 1280, height: 720 }, hasTouch: true });
      await watchGpuPage(base);
      await base.goto(process.env.BAUM_BASIS_URL + '?q=high');
      await waitForGpuPage(base);
      before = await info(base);
      assert.ok(after.calls - before.calls <= 4 && off.calls - before.calls <= 4);
    }
    console.log(JSON.stringify({ teil: 'GPU', before, after, withSmoke: off.calls, startupErrors: startupErrors.length }));
  } else {
    assert.deepEqual(startupErrors, []);
    // Hover einzelner Kerze samt Touch-Druck; danach wieder aus für den 20-s-Selbststart.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [idle.c[0]] });
    await page.waitForFunction(() => window.__R2__.world.candles[0].object.material.emissiveIntensity > .9);
    assert.equal(await page.evaluate(() => window.__R2__.ctx.canvas.style.cursor), 'pointer');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    const outAt = Date.now();
    await page.waitForFunction(() => !window.__R2__.world.candles[0].lit);
    await page.waitForFunction(() => window.__R2__.ctx.scene.getObjectByName("tree-smoke").visible);
    await page.waitForFunction(() => !window.__R2__.ctx.scene.getObjectByName('tree-smoke').visible);
    await page.waitForFunction(() => window.__R2__.world.candles[0].object.material.emissiveIntensity === .10);
    await page.waitForFunction(() => {
      const glow = window.__R2__.world.candles[0].object.material.emissiveIntensity;
      return glow > .18 && glow < .5;
    }, null, { timeout: 10500 });
    await page.waitForFunction(() => window.__R2__.world.candles[0].lit, null, { timeout: 23000 });
    const relitMs = Date.now() - outAt;
    assert.ok(relitMs >= 19_500 && relitMs < 22_000);
    // Garantierte Überlappung: Kerzenhülle auf denselben Blickstrahl VOR das echte Puzzle-Päckchen stellen.
    const gift = await page.evaluate(() => {
      const { world, ctx } = window.__R2__;
      const p = world.presents.find(p => p.id === 'puzzle').root.getWorldPosition(ctx.camera.position.clone());
      p.y += .10;
      const hit = ctx.scene.getObjectByName('tree-candle-hit-1');
      hit.position.copy(hit.parent.worldToLocal(p.clone().lerp(ctx.camera.position, .28)));
      hit.updateWorldMatrix(true, false);
      p.project(ctx.camera);
      return { x: Math.round((p.x + 1) / 2 * innerWidth), y: Math.round((1 - p.y) / 2 * innerHeight) };
    });
    const before = (await sceneState()).taps;
    assert.equal(before.at(-1), 'candle:out');
    await tap(gift);
    await page.waitForFunction(() => window.__R2__.ctx.state.current === 'game');
    assert.deepEqual((await sceneState()).taps, before);
    console.log(JSON.stringify({ teil: 'L4/L5', touchGlow: true, hinweisNach8s: true, relitMs,
      ueberlappung: 'Päckchen geöffnet, kein zusätzliches room:tap', errors, pageErrors }));
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(pageErrors, []);
} finally {
  await browser?.close();
  srv.stop();
}

