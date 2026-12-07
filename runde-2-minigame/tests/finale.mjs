// Unter der gemeinsamen Testsperre nach npm run build starten.
// node tests/finale.mjs [--gpu <QA-Ordner>]
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { launch, preview } from './tools/browser.mjs';
import { waitForGpuPage, watchGpuPage } from './tools/gpu-page.mjs';

const gpu = process.argv[2] === '--gpu';
const out = process.argv[3];
if (gpu) await mkdir(out, { recursive: true });
const srv = await preview(Number(process.env.SHIPIT_PORT ?? 18255));
let browser;
try {
  browser = await launch({ gpu });
  for (const [view, width, height, handy] of gpu ? [['desktop', 1280, 720, false], ['handy', 390, 844, true]] : [['logik', 390, 844, true]]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: handy, isMobile: handy });
    const errors = [], pageErrors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => pageErrors.push(e.message));
    if (gpu) await watchGpuPage(page);
    await page.goto(`${srv.url}?q=${handy ? 'low' : 'high'}`);
    const gpuEvents = gpu ? await waitForGpuPage(page) : [];
    await page.waitForFunction(() => window.__SHIPIT_TUNE__?.renderer.info.render.calls > 0);
    const startupErrors = errors.splice(0).filter(e => !gpu || !/VALIDATE_STATUS/.test(e));

    const snapshot = () => page.evaluate(() => {
      const { ctx, world } = window.__R2__;
      const snow = ctx.scene.getObjectByName('tree-finale-snow');
      const star = ctx.scene.getObjectByName('tree-star');
      return { lit: world.candles.filter(c => c.lit).length, total: world.candles.length,
        star: star.material.emissiveIntensity, snow: snow.visible, alpha: snow.material.uniforms.uFade.value,
        age: snow.material.uniforms.uAge.value, points: snow.geometry.drawRange.count,
        calls: ctx.renderer.info.render.calls };
    });
    const sleighGone = () => page.waitForFunction(() => !window.__SHIPIT_TUNE__.scene.getObjectByName('nikolaus-schlitten')?.visible);
    const shot = name => page.screenshot({ path: join(out, `${view}-${name}.png`) });

    await page.evaluate(() => {
      const { ctx, world } = window.__R2__;
      world.candles[0].setLit(false);
      world.candles.at(-1).setLit(false);
      window.finaleTest = { flashes: [], events: [] };
      for (const candle of world.candles) {
        const flash = candle.flash.bind(candle);
        candle.flash = ms => { window.finaleTest.flashes.push([candle.object.position.y, performance.now()]); flash(ms); };
      }
      ctx.events.on('finale:start', () => window.finaleTest.events.push(ctx.state.current));
    });
    await sleighGone();
    const before = await snapshot();
    assert.equal(before.lit, before.total - 2);
    assert.equal(before.snow, false);
    if (gpu) await shot('vor');
    await page.evaluate(() => { window.finaleTest.started = performance.now(); window.__R2__.finale(); });
    const at = seconds => page.waitForFunction(seconds => performance.now() - window.finaleTest.started >= seconds * 1000, seconds);
    await at(2);
    const peak = await snapshot();
    if (gpu) await shot('2s');
    assert.equal(peak.lit, peak.total);
    assert.ok(peak.star > before.star + 1 && peak.snow && peak.alpha > .9);
    const flashes = await page.evaluate(() => window.finaleTest.flashes);
    assert.equal(flashes.length, peak.total);
    assert.ok(flashes.every(([y], i) => i === 0 || y >= flashes[i - 1][0]));
    const waveMs = Math.round(flashes.at(-1)[1] - flashes[0][1]);
    assert.ok(waveMs > 500, `Lichtwelle nicht gestaffelt: ${waveMs} ms`);
    if (gpu) {
      await at(6);
      await shot('6s');
    }
    await at(10);
    await sleighGone();
    const after = await snapshot();
    if (gpu) await shot('nach');
    assert.ok(!after.snow && after.alpha === 0 && after.star > before.star && after.star < peak.star);
    assert.equal(after.calls, before.calls);

    // Im Logiklauf folgt zugleich der Nachweis „letztes Päckchen gelöst → Schließen → Finale“.
    let delta, g6;
    if (!gpu) {
      await page.evaluate(() => {
        const r2 = window.__R2__;
        for (const present of r2.world.presents) {
          if (present.id !== 'puzzle') r2.progress.record(present.id, { score: 17 });
        }
        r2.finale();
      });
      const xy = await page.evaluate(() => {
        const { world, ctx } = window.__R2__;
        const p = world.presents.find(p => p.id === 'puzzle').root.getWorldPosition(ctx.camera.position.clone());
        p.y += .10; p.project(ctx.camera);
        return { x: (p.x + 1) * innerWidth / 2, y: (1 - p.y) * innerHeight / 2 };
      });
      await page.waitForFunction(() => window.__SHIPIT_TUNE__.scene.getObjectByName('tree-finale-snow').visible);
      await page.touchscreen.tap(xy.x, xy.y);
      await page.waitForFunction(() => window.__R2__.ctx.state.current === 'game');
      await page.evaluate(() => window.__R2_DEBUG__.solve());
      const result = () => page.evaluate(() => {
        const { world, progress } = window.__R2__;
        const star = world.presents.find(p => p.id === 'puzzle').root.getObjectByName('stern');
        return { done: progress.done('puzzle'), best: progress.best('puzzle'), score: progress.best('memory')?.score,
          goldStar: star.visible, persisted: JSON.parse(localStorage.getItem('nikolausabend.v1')).puzzle?.best };
      });
      await page.waitForFunction(() => window.__R2__.progress.done('puzzle'));
      g6 = await result();
      assert.ok(g6.done && g6.goldStar && Number.isFinite(g6.best.ms) && g6.score === 17);
      assert.deepEqual(g6.persisted, g6.best);
      assert.deepEqual(await page.evaluate(() => window.finaleTest.events), ['room', 'room']);
      await page.evaluate(() => window.__R2__.close());
      await page.waitForFunction(() => window.finaleTest.events.length === 3);
      assert.deepEqual(await page.evaluate(() => window.finaleTest.events), ['room', 'room', 'room']);
      await page.reload();
      await page.waitForFunction(() => window.__R2__?.ctx.renderer.info.render.calls > 0);
      assert.deepEqual(await result(), g6);
    } else {
      // Gleicher render-Pass, identischer Szenenzustand: nur Snow für den Vergleich umschalten.
      delta = await page.evaluate(async () => {
        const { ctx } = window.__R2__;
        const { renderer } = ctx;
        const snow = ctx.scene.getObjectByName('tree-finale-snow');
        window.__R2__.finale();
        await new Promise(resolve => setTimeout(resolve, 750));
        return new Promise(resolve => {
          const render = renderer.render;
          renderer.render = function (scene, camera) {
            if (scene !== ctx.scene || !snow.visible) return render.call(this, scene, camera);
            renderer.render = render;
            const base = renderer.info.render.calls;
            snow.visible = false;
            render.call(this, scene, camera);
            const without = renderer.info.render.calls - base;
            snow.visible = true;
            render.call(this, scene, camera);
            resolve(renderer.info.render.calls - base - without * 2);
          };
        });
      });
      assert.ok(delta >= 1 && delta <= 3, `Draw-Call-Delta: ${delta}`);
    }
    const gpuName = !gpu ? undefined : await page.evaluate(() => {
      const gl = window.__SHIPIT_TUNE__.renderer.getContext();
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      return ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
    });
    assert.deepEqual([...startupErrors, ...errors, ...pageErrors], []);
    console.log(JSON.stringify({ ok: true, view, gpu: gpuName, gpuEvents: gpuEvents.map(e => e.kind),
      before, peak, after, waveMs, delta, g6, errors: [...errors, ...pageErrors] }));
    await page.close();
  }
} finally { await browser?.close(); srv.stop(); }
