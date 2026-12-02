// npm run build && node tests/cabin.mjs
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { assertPortFree } from './tools/port-guard.mjs';

const common = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8' }).trim();
const out = resolve(process.env.SHIPIT_SCREENSHOTS ?? join(dirname(common), '_work', 'huette-kamera'));
const port = Number(process.env.CABIN_PORT ?? 18279);
const url = new URL(process.env.SHIPIT_URL ?? `http://127.0.0.1:${port}/`);
url.search = '?debug&manualClock&ff=cabin:1';
// Optional hardware capture; no software renderer is accepted for the proof.
const gpu = process.env.SHIPIT_CABIN_GPU === '1';
let server, browser;
try {
  await mkdir(out, { recursive: true });
  if (!process.env.SHIPIT_URL) {
    await assertPortFree(port);
    await new Promise((ok, fail) => {
      server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--bypass-lock', '--strictPort', '--port', String(port), '--host', '127.0.0.1'], { detached: true });
      const limit = setTimeout(() => fail(new Error('Preview startet nicht')), 8000);
      server.stdout.on('data', chunk => { if (chunk.includes(`127.0.0.1:${port}`)) { clearTimeout(limit); ok(); } });
      server.on('error', e => { clearTimeout(limit); fail(e); });
      server.on('exit', code => { clearTimeout(limit); fail(new Error(`Preview beendet (${code})`)); });
    });
  }
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'),
    args: gpu ? ['--use-gl=angle', '--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface', '--ignore-gpu-blocklist']
      : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 1100, height: 620 }, hasTouch: true });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(`HTTP ${r.status()}: ${r.url()}`); });
  await page.goto(url.href);
  await page.waitForFunction(() => window.__SHIPIT__?.cabin);
  const tick = (n = 1, draw = false) => page.evaluate(([n, draw]) => {
    for (let i = 0; i < n; i++) window.__SHIPIT__.step(.05, draw && i === n - 1);
  }, [n, draw]);
  const snapshot = () => page.evaluate(() => window.__SHIPIT__.snapshot());
  const cabin = () => page.evaluate(() => window.__SHIPIT__.cabin());
  const events = (name) => page.evaluate(n => window.__SHIPIT__.events.filter(e => e.name === n), name);
  const center = [550, 310], hint = page.locator('#cabin-hint');
  if (gpu) {
    await page.selectOption('#quality', 'low');
    await tick(1, true);
    await tick(1, true);
    const proof = await page.evaluate(() => {
      const renderer = window.__SHIPIT_TUNE__.renderer;
      const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
      return { lost: gl.isContextLost(), device: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL), calls: window.__SHIPIT__.info().render.calls };
    });
    const session = await browser.newBrowserCDPSession();
    const { gpu: gpuInfo } = await session.send('SystemInfo.getInfo');
    await session.detach();
    const device = proof.device || gpuInfo.auxAttributes?.glRenderer || '';
    console.log('GPU-Renderer:', device);
    assert.match(device, /Vulkan/i);
    assert.match(device, /NVIDIA/i);
    assert.doesNotMatch(device, /SwiftShader|llvmpipe/i);
    assert.ok(!proof.lost && proof.calls > 0 && proof.calls <= 240, JSON.stringify({ ...proof, errors }));
    console.log('GPU-Hütte (Niedrig):', JSON.stringify(proof));
  }
  await page.selectOption('#quality', 'low');
  await tick(1, true);
  const initial = await snapshot();
  await tick(19);
  const breathing = await snapshot();
  assert.ok(Math.abs(initial.camera[1] - breathing.camera[1]) > 1.5 && Math.abs(initial.camera[1] - breathing.camera[1]) <= 4.8);
  assert.equal(initial.lock, false);
  let totalTurn = 0;
  // 810 px × 0,0028 ergeben −2,268 rad; drei Drags bleiben ein Vollkreis-Test.
  for (let i = 0; i < 3; i++) {
    const from = (await cabin()).yaw;
    await page.mouse.move(90, 310); await page.mouse.down();
    await page.mouse.move(900, 310, { steps: 6 }); await page.mouse.up();
    const angle = (to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
    assert.equal((await cabin()).yaw, from, 'Mausweg wirkt erst über den gedämpften Tick');
    await tick(1);
    const first = angle((await cabin()).yaw);
    await tick(23);
    const end = angle((await cabin()).yaw);
    // Mit λ=6,5 und dt=50 ms sind nach einem Tick ~28 % der Drehung erreicht.
    assert.ok(first > -.66 && first < -.60 && Math.abs(end + 2.268) < .003, `damped yaw ${first} → ${end}`);
    totalTurn += end;
  }
  assert.ok(totalTurn < -2 * Math.PI);
  assert.equal((await events('shake')).length, 0, 'Drag nie als Klick behandeln');
  // Lead #061: Die echte Hütte (051) startet mit brennendem Kamin (erster Eindruck); der Stub startete aus.
  assert.equal((await cabin()).fire, true);
  await page.mouse.move(420, 100); await page.mouse.down(); await page.mouse.move(420, 485); await page.mouse.up();
  await tick(24); assert.ok(Math.abs((await snapshot()).pitch - 35 * Math.PI / 180) < .003);
  const cdp = await page.context().newCDPSession(page);
  // Bei 0,0028 rad/px braucht der Weg von +35° auf −55° mindestens 562 px.
  for (let i = 0; i < 2; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{x: 730, y: 460}] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{x: 735, y: 90}] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  await tick(24); assert.ok(Math.abs((await snapshot()).pitch + 55 * Math.PI / 180) < .003);
  assert.equal((await snapshot()).lock, false);
  console.log('Sitzkamera: Maus-Drag über 360°, Touch-Drag, Pitch +35°/−55°, Atmung, kein Pointer Lock');

  async function aim(id) {
    await page.mouse.move(...center);
    await page.evaluate(id => window.__SHIPIT__.aimCabin(id), id);
    // Das langsamere Nachführen braucht Zeit, bevor der Strahl kleine Ziele trifft.
    await tick(32); assert.equal((await cabin()).target, id);
  }
  async function click() { await page.mouse.click(...center); await tick(); }
  async function screenshot(name) { await tick(1, true); await page.screenshot({path: join(out, `${name}.png`), animations: "disabled"}); }
  await aim('fire'); assert.match(await hint.textContent(), /Kamin löschen/);
  await screenshot('01-hinweis');
  // Hütte blendet weich (Zeitkonstante 2,7/s, ~1,5 s laut Auftrag) → 2 s Spielzeit warten.
  await click(); await tick(40); assert.ok((await cabin()).fireLevel < .03, `Kamin aus: ${(await cabin()).fireLevel}`);
  await click(); await tick(40); assert.ok((await cabin()).fireLevel > .8, `Kamin wieder an: ${(await cabin()).fireLevel}`);
  await aim('candle'); await click(); assert.equal((await cabin()).candle, false);
  await click(); assert.equal((await cabin()).candle, true);
  await aim('lamp'); await click(); assert.equal((await cabin()).lamp, false);
  await click(); assert.equal((await cabin()).lamp, true);
  const scroll = page.getByRole('dialog', { name: 'Der goldene Stern' });
  await aim('wish'); assert.equal(await hint.textContent(), 'Wunschzettel lesen');
  await click(); await scroll.waitFor();
  assert.match(await scroll.textContent(), /ganz viel Liebe für die Menschen, die uns wichtig sind\. Frohe Weihnachten!/);
  await screenshot('schriftrolle-desktop');
  await page.keyboard.press('Escape'); await scroll.waitFor({ state: 'hidden' });
  assert.equal((await snapshot()).lock, false);
  assert.equal(await page.evaluate(() => window.__SHIPIT__.state()), 'desk');
  await click(); await scroll.getByRole('button', { name: 'Schriftrolle schließen' }).click();
  await scroll.waitFor({ state: 'hidden' });

  await page.setViewportSize({ width: 390, height: 844 });
  await tick(2);
  await page.touchscreen.tap(195, 422); await scroll.waitFor();
  await screenshot('schriftrolle-handy-hoch');
  const box = await scroll.boundingBox();
  assert.ok(box.x >= 0 && box.x + box.width <= 390 && box.y + box.height <= 844);
  await page.touchscreen.tap(6, 6); await scroll.waitFor({ state: 'hidden' });
  await page.setViewportSize({ width: 1100, height: 620 });
  console.log('Schriftrolle OK · Mausklick, Tap, Schließknopf, Esc und Tap daneben');

  await aim('window'); const before = await snapshot();
  await click(); await tick(10); assert.ok((await cabin()).progress > .3 && (await cabin()).progress < .7);
  await tick(15); assert.equal((await cabin()).progress, 1);
  assert.ok(Math.hypot(...(await snapshot()).camera.map((v, i) => v - before.camera[i])) > 400);
  await screenshot('02-fenster-lehnen');
  await page.keyboard.press('Escape'); await tick(25); assert.equal((await cabin()).progress, 0);
  await aim('window'); await click(); await tick(24); await click(); await tick(25); assert.equal((await cabin()).progress, 0);
  await aim('cocoa'); assert.match(await hint.textContent(), /Marshmallow anstupsen/);
  const mallows = async () => (await cabin()).marshmallow;
  assert.deepEqual(await mallows(), { floating: 5, sinking: false, sunk: 0 });
  // Reuse the same close-up throughout; restore the real seat for pointer picking.
  async function cocoaShot(name, dt = .05) {
    await page.evaluate(dt => {
      const renderer = window.__SHIPIT_TUNE__.renderer, render = renderer.render;
      const scene = window.__SHIPIT_SCENE__, root = window.__SHIPIT_CABIN_WORLD__.root;
      const at = root.getObjectByName('cabin-hit:cocoa').getWorldPosition(root.position.clone());
      renderer.render = function (s, camera) {
        if (s !== scene) return render.call(this, s, camera);
        const pos = camera.position.clone(), rot = camera.quaternion.clone(), fov = camera.fov;
        camera.position.copy(at).add({ x: 55, y: 129, z: 97 });
        camera.lookAt(at.x, at.y + 29, at.z); camera.fov = 35; camera.updateProjectionMatrix();
        try { return render.call(this, s, camera); }
        finally { camera.position.copy(pos); camera.quaternion.copy(rot); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }
      };
      document.querySelector('.ship-ui').style.visibility = 'hidden';
      try { window.__SHIPIT__.step(dt); }
      finally { renderer.render = render; }
    }, dt);
    await page.screenshot({path:join(out, `${name}.png`)});
    await page.evaluate(() => { document.querySelector('.ship-ui').style.visibility = ''; });
  }
  await cocoaShot('03-kakao-vorher');
  await page.mouse.click(...center);
  assert.deepEqual(await mallows(), { floating: 4, sinking: true, sunk: 0 });
  if (gpu) {
    // manualClock takes positive steps only: the first render is 1 µs after click.
    let last = 0;
    await cocoaShot('kakao-00', .000001);
    for (const n of [4,8,14,20,26]) {
      await tick(n - last - 1);
      await cocoaShot(`kakao-${String(n * 5).padStart(2, '0')}`);
      if (n === 8) {
        await page.mouse.click(...center);
        assert.deepEqual(await mallows(), { floating: 4, sinking: true, sunk: 0 });
      }
      last = n;
    }
  } else {
    await tick(8); await cocoaShot('04-kakao-sinkt');
    await page.mouse.click(...center); // Kein zweites Stück während des Sinkens.
    assert.deepEqual(await mallows(), { floating: 4, sinking: true, sunk: 0 });
    await tick(24);
  }
  await cocoaShot('05-kakao-nachher');
  assert.deepEqual(await mallows(), { floating: 4, sinking: false, sunk: 1 });
  for (let n = 2; n <= 5; n++) {
    await page.touchscreen.tap(...center); await tick(26);
    assert.deepEqual(await mallows(), { floating: 5 - n, sinking: false, sunk: n });
  }
  assert.match(await hint.textContent(), /Alle Marshmallows versunken/);
  await click();
  assert.deepEqual(await mallows(), { floating: 5, sinking: false, sunk: 0 });
  console.log('Kakao OK · Mausklick, Touch, Sinkphase, Doppelklickschutz, leere Tasse und Nachfüllen');
  await aim('globe'); await click(); assert.equal((await events('shake')).length, 1);
  assert.match(await hint.textContent(), /Hineinfliegen/);
  await click(); assert.equal(await page.evaluate(() => window.__SHIPIT__.state()), 'flyin');
  // Lead #119: Flugdauer hängt am Flag transition (3,5 s alt, 4,5 s Linse); 100 Ticks · 0,05 s = 5 s.
  await tick(100); assert.equal(await page.evaluate(() => window.__SHIPIT__.state()), 'village');
  await page.evaluate(() => { const d = window.__SHIPIT__; d.go('pause'); d.go('flyout'); });
  await tick(100); const seat = await snapshot();
  assert.equal(await page.evaluate(() => window.__SHIPIT__.state()), 'desk');
  assert.ok(Math.hypot(...seat.camera.map((v, i) => v - initial.camera[i])) < 7);
  await page.locator('#shake').click(); assert.equal((await events('shake')).length, 2);
  // Startbutton gezielt aus einer anderen Blickrichtung: noch kein Kameratick nach dem Klick.
  await aim('fire');
  await page.locator('#start').click(); assert.equal(await page.evaluate(() => window.__SHIPIT__.state()), 'flyin');
  const launch = await page.evaluate(() => window.__SHIPIT__.deskFlight());
  const globe = (await cabin()).anchors.globe;
  assert.ok(Math.hypot(...launch.startAim.map((v, i) => v - globe[i])) < .01, JSON.stringify(launch));
  const toGlobe = globe.map((v, i) => v - launch.start[i]);
  const eyeAlignment = launch.startView.reduce((sum, v, i) => sum + v * toGlobe[i], 0) / Math.hypot(...toGlobe);
  assert.ok(eyeAlignment < .99, `Starttest muss aus einer anderen Blickrichtung kommen (${eyeAlignment})`);
  await tick(100);
  assert.equal(await page.evaluate(() => window.__SHIPIT__.state()), 'village');
  console.log('Einflug aus Kaminsicht: Ziel Kugelmitte, Wandparameter', launch.wall.toFixed(5), '· Dorf nach spätestens 100 Ticks');
  assert.deepEqual(errors, []);
  console.log('Hütte OK · Feuer weich ein/aus, Lampe/Kerze, Fensterfahrt 1,2 s und zurück, Kugel schütteln/Einflug und UI-Buttons · 0 Fehler');
} finally {
  try { await browser?.close(); } finally {
    if (server?.pid && server.exitCode === null && server.signalCode === null) {
      process.kill(-server.pid, 'SIGTERM');
    }
  }
}
