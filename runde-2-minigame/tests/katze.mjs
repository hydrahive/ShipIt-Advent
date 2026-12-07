// SHIPIT_PORT=18258 bash tests/tools/mit-sperre.sh node tests/katze.mjs
// Optional: KATZE_GPU_DIR=/absoluter/pfad für die Sichtprobe auf Vulkan.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { launch, preview } from './tools/browser.mjs';
import { watchGpuPage, waitForGpuPage } from './tools/gpu-page.mjs';

const output = process.env.KATZE_GPU_DIR;
if (output) await mkdir(output, { recursive: true });
const srv = await preview();
let browser;
try {
  browser = await launch({ gpu: Boolean(output) });
  for (const [label, width, height, isMobile] of [['desktop', 1280, 720, false], ['handy', 390, 844, true]]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile });
    const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(e.message));
    if (output) await watchGpuPage(page);
    await page.goto(output ? srv.url : srv.url + '?q=low');
    await page.waitForFunction(() => window.__SHIPIT_TUNE__?.renderer.info.render.calls > 0);
    if (output) await waitForGpuPage(page);
    const info = await page.evaluate(() => {
      const { ctx } = window.__R2__;
      const cat = ctx.scene.getObjectByName('teppichkatze');
      const body = cat.getObjectByName('katze-atmung');
      const ear = cat.getObjectByName('katze-ohr');
      const tail = cat.getObjectByName('katze-schwanz');
      const paw = cat.getObjectByName('katze-vorderpfoten');
      const head = cat.getObjectByName('katze-kopf');
      const open = cat.getObjectByName('katze-augen-offen');
      const surface = body.material;
      const tailPos = tail.geometry.getAttribute('position');
      window.catQA = { taps: [], frames: [], head, paw, open, surface };
      ctx.events.on('room:tap', p => window.catQA.taps.push(p.id));
      const v = cat.getWorldPosition(ctx.camera.position.clone());
      v.y += .115; v.project(ctx.camera);
      ctx.onFrame((_, t) => {
        if (window.catQA.taps.length === 0) window.catQA.frames.push([t, body.scale.y, ear.rotation.z, tailPos.getY(tailPos.count - 1)]);
      });
      const gl = ctx.renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
      const calls = ctx.renderer.info.render.calls;
      let catMeshes = 0;
      cat.traverseVisible(o => { if (o.isMesh) catMeshes++; });
      return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight,
        calls, catMeshes, renderer: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) };
    });
    assert(info.x > 0 && info.x < width && info.y > 0 && info.y < height, 'Katze im Ausschnitt');
    if (output) {
      assert.match(info.renderer, /Vulkan/);
      assert.doesNotMatch(info.renderer, /SwiftShader|llvmpipe/);
      assert(info.calls < 200 && info.catMeshes <= 8);
      await page.screenshot({ path: join(output, `${label}-schlaf.png`) });
    }
    await page.waitForFunction(() => {
      const f = window.catQA.frames;
      return f.some(r => r[1] > 1.035) && f.some(r => r[1] < .965) && f.some(r => Math.abs(r[2]) > .12)
        && f.some(r => r[3] > .06);
    }, null, { timeout: 45000 }).catch(async e => {   // Ohr zuckt 0,42 s je 6,4 s; unter Last (~5 FPS) erst nach mehreren Zyklen getroffen
      const f = await page.evaluate(() => window.catQA.frames);
      const ext = i => [Math.min(...f.map(r => r[i])), Math.max(...f.map(r => Math.abs(r[i])))];
      throw new Error(`Eigenbewegung unvollständig: frames=${f.length} atem=${ext(1)} ohr=${ext(2)} schwanz=${ext(3)} · ${e.message}`);
    });
    if (output) {
      if (!isMobile) {
        await page.mouse.move(info.x, info.y);
        await page.waitForFunction(() => window.catQA.surface.emissiveIntensity > .12);
        assert.equal(await page.locator('canvas').first().evaluate(el => el.style.cursor), 'pointer');
        await page.mouse.move(2, 2);
      } else {
        await page.waitForFunction(() => window.catQA.surface.emissiveIntensity > .06, null, { timeout: 7000 });
      }
    }
    await page.touchscreen.tap(info.x, info.y);
    await page.waitForFunction(() => window.catQA.open.visible && window.catQA.paw.position.z > .08);
    if (output) await page.screenshot({ path: join(output, `${label}-wach.png`) });
    assert.deepEqual(await page.evaluate(() => window.catQA.taps), ['cat']);
    await page.waitForFunction(() => !window.catQA.open.visible && window.catQA.head.position.y < .11);
    await page.touchscreen.tap(info.x, info.y);
    await page.touchscreen.tap(info.x, info.y);
    await page.waitForFunction(() => window.catQA.open.visible && window.catQA.head.rotation.y > 2);
    if (output) await page.screenshot({ path: join(output, `${label}-fensterblick.png`) });
    await page.waitForFunction(() => !window.catQA.open.visible && window.catQA.head.position.y < .11);
    // Künstliches Überlappen des echten Puzzle-Treffers prüft Priorität statt bloß Abstand.
    await page.evaluate(() => {
      const { ctx, world } = window.__R2__;
      const cat = ctx.scene.getObjectByName('teppichkatze');
      const puzzle = world.presents.find(p => p.id === 'puzzle');
      window.catQA.puzzleStart = puzzle.root.position.clone();
      puzzle.root.position.copy(cat.position);
    });
    await page.touchscreen.tap(info.x, info.y);
    await page.waitForFunction(() => window.__R2__.ctx.state.current === 'game');
    await page.evaluate(() => {
      const { world, close } = window.__R2__;
      world.presents.find(p => p.id === 'puzzle').root.position.copy(window.catQA.puzzleStart);
      close();
    });
    await page.waitForFunction(() => window.__R2__.ctx.state.current === 'room');
    if (output) await page.screenshot({ path: join(output, `${label}-zurueck.png`) });
    const { taps, frames } = await page.evaluate(() => window.catQA);
    assert.deepEqual(taps, ['cat', 'cat', 'cat:look']);
    assert.deepEqual(errors, []);
    const range = i => [Math.min(...frames.map(r => r[i])), Math.max(...frames.map(r => r[i]))].map(x => +x.toFixed(3));
    console.log(JSON.stringify({ format: `${width}×${height}`, taps, paketVorrang: true, schlafNachReaktion: true,
      atmung: range(1), ohr: range(2), schwanz: range(3), ...info, errors }));
    await page.close();
  }
} finally { await browser?.close(); srv.stop(); }
