// Gegen eine eigene Build-Preview unter der gemeinsamen Testsperre ausführen.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { DESK_SCALE, GLOBE_CENTER } from '../src/config/layout.ts';

const output = process.env.SHIPIT_SCREENSHOTS;
const url = new URL(process.env.SHIPIT_URL);
url.search = '?debug&manualClock&ff=cabin:1';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'),
  args: ['--use-gl=angle', '--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface', '--ignore-gpu-blocklist'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(`HTTP ${r.status()}: ${r.url()}`); });
  // Deliberately keep selected local responses pending on a fresh context.
  // Without a readiness gate the first render can use incomplete maps.
  let requests = 0;
  await page.route(/\/(walnut-|fichtenrinde-|stein-)[^/]+\.webp$/, async route => {
    requests++;
    await new Promise(ok => setTimeout(ok, 1300));
    await route.continue();
  });
  const start = performance.now();
  await page.goto(url.href, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.__SHIPIT__?.state() === 'desk');
  await page.addStyleTag({ content: '.ship-ui,#christmas-card {visibility:hidden!important}' });
  await page.evaluate(({ scale, center }) => {
    const { renderer } = window.__SHIPIT_TUNE__;
    const room = window.__SHIPIT_CABIN_WORLD__;
    const render = renderer.render.bind(renderer);
    window.__textureProbe = { pose: 'totale', maps() {
      const maps = new Set();
      room.root.traverse(o => {
        if (o.material) for (const mat of [o.material].flat()) for (const v of Object.values(mat)) if (v?.isTexture) maps.add(v);
      });
      return { total: maps.size, missing: [...maps].filter(t => !t.image).length };
    } };
    const world = ([x,y,z]) => [x * scale, center.y + (y - room.anchors.globeCenter.y) * scale, z * scale];
    renderer.render = (scene, camera) => {
      const pose = window.__textureProbe.pose;
      if (pose && scene === window.__SHIPIT_SCENE__) {
        const [eye, aim, fov] = pose === 'totale' ? [[.10,1.31,1.68],[.07,1.02,-.35],55]
          : pose === 'fenster' ? [[-.44,1.39,-.19],[-.65,1.41,-1.13],58]
            : [[-.72,1.04,1.0],[-1.61,.54,-.63],46];
        camera.position.set(...world(eye)); camera.lookAt(...world(aim)); camera.fov = fov; camera.updateProjectionMatrix();
      }
      render(scene, camera);
    };
  }, { scale: DESK_SCALE, center: GLOBE_CENTER });
  const readyMaps = await page.evaluate(() => window.__textureProbe.maps());
  let initialMs;
  for (const phase of ['start', 'rueckkehr']) {
    for (const pose of ['totale','fenster','baum']) {
      await page.evaluate(pose => { window.__textureProbe.pose = pose; window.__SHIPIT__.step(1/60); }, pose);
      if (phase === 'start' && pose === 'totale') initialMs = Math.round(performance.now() - start);
      await page.screenshot({path:join(output, `${phase}-${pose}.png`)});
    }
    if (phase === 'start') await page.evaluate(() => {
      const d = window.__SHIPIT__;
      window.__textureProbe.pose = null;
      d.go('flyin'); d.skipFlyin(); d.step(.05);
      d.go('pause'); d.go('flyout');
      for (let i=0; i<92; i++) d.step(.05, i===91);
      if (d.state() !== 'desk') throw Error('Rückflug nicht abgeschlossen');
    });
  }
  const result = await page.evaluate(() => {
    const r = window.__SHIPIT_TUNE__.renderer, gl = r.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
    return { gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL), calls: window.__SHIPIT__.info().render.calls,
      returnMaps: window.__textureProbe.maps() };
  });
  console.log(JSON.stringify({initialMs, requests, readyMaps, ...result, errors}));
  assert.match(result.gpu ?? '', /NVIDIA.*Vulkan/);
  assert.ok(requests > 0);
  assert.deepEqual(errors, []);
  if (!process.env.SHIPIT_BASELINE) {
    assert.equal(readyMaps.missing, 0, 'Der erste Hüttenframe darf nicht vor der Texturbereitschaft starten');
    assert.ok(result.calls <= 240);
    assert.ok(initialMs < 10000, `Erstes Bild nach ${initialMs} ms`);
  }
} finally { await browser.close(); }
