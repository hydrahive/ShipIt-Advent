// Build prüfen und über die gemeinsame Testsperre starten.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium, devices } from 'playwright-core';

const url = new URL(process.env.SHIPIT_URL ?? 'http://127.0.0.1:18363/');
const out = process.env.SHIPIT_SCREENSHOTS ?? '/tmp/shipit-touch';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'),
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  for (const [device, landscape, name] of [
    ['iPhone 13', false, 'handy-hoch'], ['iPhone 13', true, 'handy-quer'], ['iPad Pro 11', true, 'tablet-quer'],
  ]) {
    const { defaultBrowserType: _, ...profile } = devices[device];
    const { width, height } = profile.viewport;
    const context = await browser.newContext({ ...profile, ...(landscape && { viewport: { width: height, height: width } }) });
    try {
      const page = await context.newPage();
      const errors = [];
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', e => errors.push(e.message));
      page.on('response', r => { if (r.status() >= 400) errors.push(`HTTP ${r.status()}: ${r.url()}`); });
      await page.addInitScript(() => {
        window.__touchLockAttempts = 0;
        HTMLElement.prototype.requestPointerLock = () => { window.__touchLockAttempts++; throw new Error('Pointer Lock on touch'); };
      });
      const cabin = name !== 'handy-quer';
      const at = new URL(url); at.search = `?debug&manualClock&ff=cabin:${+cabin}`;
      await page.goto(at.href);
      await page.waitForFunction(() => window.__SHIPIT__?.manualClock);
      const snap = () => page.evaluate(() => window.__SHIPIT__.snapshot());
      const state = () => page.evaluate(() => window.__SHIPIT__.state());
      const tick = (n = 1, draw = false) => page.evaluate(([n, draw]) => {
        for (let i = 0; i < n; i++) window.__SHIPIT__.step(.05, draw && i === n - 1);
      }, [n, draw]);
      const target = id => page.locator(`#touch-${id}`);
      const cdp = await context.newCDPSession(page);
      const point = (x, y, id = 1) => ({ x: Math.round(x), y: Math.round(y), id });
      const touch = (type, ...points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
      const rect = async locator => { const r = await locator.boundingBox(); assert.ok(r); return r; };
      const mid = async locator => { const r = await rect(locator); return point(r.x + r.width / 2, r.y + r.height / 2); };
      async function tap(locator) { await locator.tap(); await tick(); }
      async function gesture(a, b) { await touch('touchStart', a); await touch('touchMove', b); await touch('touchEnd'); await tick(20); }
      async function near(id) {
        assert.equal(await page.evaluate(id => {
          const d = window.__SHIPIT__, [x,,z] = d.anchors()[id];
          d.teleport(x, z); return d.snapshot().nearest;
        }, id), id);
        await tick();
      }
      await page.selectOption('#quality', 'low'); await tick(1, true);
      assert.equal(await page.evaluate(() => window.__SHIPIT__.flags.touch), true);
      assert.equal(await target('controls').isVisible(), false);
      const size = page.viewportSize();
      const before = cabin ? await page.evaluate(() => window.__SHIPIT__.cabin().yaw) : (await snap()).camera[0];
      await gesture(point(size.width * .45, size.height * .44), point(size.width * .69, size.height * .44));
      if (cabin) assert.ok(Math.abs((await page.evaluate(() => window.__SHIPIT__.cabin().yaw)) - before) > .2);
      else assert.ok(Math.abs((await snap()).camera[0] - before) > 5);
      const center = point(size.width / 2, size.height / 2);
      const aim = async id => { await page.evaluate(id => window.__SHIPIT__.aimCabin(id), id); await tick(25); };
      const pressCenter = async () => { await touch('touchStart', center); await touch('touchEnd'); await tick(); };
      if (cabin) {
        if (name === 'tablet-quer') {
          for (const [id, key] of [['fire','fire'], ['lamp','lamp'], ['candle','candle'], ['window','lean']]) {
            await aim(id);
            const old = await page.evaluate(key => window.__SHIPIT__.cabin()[key], key);
            await pressCenter();
            assert.notEqual(await page.evaluate(key => window.__SHIPIT__.cabin()[key], key), old, id);
            await tick(25); await pressCenter(); await tick(25);
            assert.equal(await page.evaluate(key => window.__SHIPIT__.cabin()[key], key), old, `${id} zurück`);
          }
        }
        await aim('globe'); await pressCenter();
        assert.ok(await page.evaluate(() => window.__SHIPIT__.events.some(e => e.name === 'shake')));
        await pressCenter();
      } else {
        await tap(page.locator('#shake'));
        assert.ok(await page.evaluate(() => window.__SHIPIT__.events.some(e => e.name === 'shake')));
        await tap(page.locator('#start'));
      }
      assert.equal(await state(), 'flyin'); await tick(94, true); assert.equal(await state(), 'village');
      const r = await rect(target('stick')), stick = point(r.x + r.width / 2, r.y + r.height / 2);
      const lookRect = await rect(target('look'));
      const pad = point(lookRect.x + 30, lookRect.y + 75, 2);
      await gesture(point(pad.x, pad.y), point(pad.x + 60, pad.y));
      const looked = await snap();
      assert.ok(Math.abs(looked.yaw) > .05, 'Wischen auf der rechten Blickfläche');
      const start = await snap();
      await touch('touchStart', stick); await touch('touchMove', point(stick.x, stick.y-r.height*.40));
      await touch('touchStart', point(stick.x, stick.y-r.height*.40), pad);
      for (const delta of [15, 35, 60]) {
        await touch('touchMove', point(stick.x, stick.y-r.height*.40), point(pad.x + delta, pad.y - 5, 2));
        await tick();
      }
      await tick(8);
      const move = await snap();
      assert.ok(Math.hypot(move.position[0]-start.position[0], move.position[2]-start.position[2]) > 1);
      assert.ok(Math.abs(move.yaw-start.yaw) > .05);
      await touch('touchCancel'); await tick(4);
      assert.ok(Math.hypot((await snap()).position[0]-move.position[0], (await snap()).position[2]-move.position[2]) < .02);
      await tap(target('pause')); assert.equal(await state(), 'pause');
      await tap(page.locator('#resume')); assert.equal(await state(), 'village');
      await near('bell'); assert.match(await target('interact').textContent(), /Glocke/);
      await tap(target('interact')); assert.equal((await snap()).data.flags.bell, true);
      await tap(target('snowball')); await tick(35);
      assert.ok(await page.evaluate(() => window.__SHIPIT__.events.some(e => e.name === 'snowball:hit')));
      await tick(1, true); await page.screenshot({path: join(out, `${name}.png`), scale: 'css'});
      await near('sleigh'); await tap(target('interact')); assert.equal(await state(), 'sleigh');
      assert.ok(await target('descend').isVisible());
      await touch('touchStart', await mid(target('jump'))); await tick(18); await touch('touchEnd');
      assert.ok((await snap()).position[1] > 3, 'Steigen mit gehaltenem Touch-Button');
      await touch('touchStart', await mid(target('descend'))); await tick(120); await touch('touchEnd');
      await tick(); assert.match(await target('interact').textContent(), /Schlitten verlassen/);
      await tap(target('interact')); assert.equal(await state(), 'village');
      assert.equal(await page.evaluate(() => window.__touchLockAttempts), 0);
      assert.deepEqual(errors, []);
      console.log(`${name}: ${size.width}×${size.height} · ${cabin ? 'Hütten-Gesten' : 'Arbeitszimmer-Parallaxe'} · Stick+Wischen gleichzeitig · Pause, Glocke, Schneeball, Schlitten rauf/runter · 0 Fehler`);
    } finally { await context.close(); }
  }
  console.log('Touch OK');
} finally { await browser.close(); }
