// npm run build; SHIPIT_PORT=18263 unter mit-sperre.sh: node tests/hauch.mjs [--gpu <QA-Ordner>]
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { launch, preview } from './tools/browser.mjs';
import { watchGpuPage, waitForGpuPage } from './tools/gpu-page.mjs';

const gpu = process.argv[2] === '--gpu', out = process.argv[3];
if (gpu) await mkdir(out, { recursive: true });
const srv = await preview(Number(process.env.SHIPIT_PORT ?? 18263));
let browser;
try {
  browser = await launch({ gpu });
  for (const mobile of [false, true]) {
    const format = mobile ? 'handy' : 'desktop';
    const page = await browser.newPage({ viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 720 },
      hasTouch: mobile, isMobile: mobile });
    const errors = [], pageErrors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => pageErrors.push(e.message));
    if (gpu) await watchGpuPage(page);
    await page.goto(`${srv.url}?q=${mobile ? 'low' : 'high'}&titel=0`);
    const gpuEvents = gpu ? await waitForGpuPage(page) : [];
    await page.waitForFunction(() => window.__R2__?.ctx.renderer.info.render.calls > 0);
    const startupErrors = errors.splice(0).filter(e => !gpu || !/VALIDATE_STATUS/.test(e));
    const glRenderer = await page.evaluate(() => {
      const { ctx } = window.__R2__;
      const pane = ctx.scene.getObjectByName('fensterhauch'), mask = pane.material.map.image;
      const gl = ctx.renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
      const taps = [], sfx = [];
      window.hauch = { pane, taps, sfx,
        alpha: (u, v) => mask.getContext('2d').getImageData(Math.round(u * 255), Math.round(v * 255), 1, 1).data[3],
        xy: (u, v) => {
          const p = ctx.camera.position.clone().set((u - .5) * pane.geometry.parameters.width,
            (.5 - v) * pane.geometry.parameters.height, 0);
          pane.localToWorld(p).project(ctx.camera);
          return { x: (p.x + 1) * innerWidth / 2, y: (1 - p.y) * innerHeight / 2 };
        } };
      const play = ctx.audio.sfx;
      ctx.audio.sfx = (name, opts) => {
        if (name !== 'step_snow') return play(name, opts);
        const proto = AudioBufferSourceNode.prototype, start = proto.start;
        let sources = 0;
        proto.start = function (...args) { sources++; return start.apply(this, args); };
        try { play(name, opts); } finally { proto.start = start; }
        sfx.push({ name, sources });
      };
      ctx.events.on('room:tap', ({ id }) => taps.push(id));
      return ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
    });
    if (gpu) {
      assert.match(glRenderer, /Vulkan/);
      assert.doesNotMatch(glRenderer, /SwiftShader|llvmpipe|lavapipe|software/i);
      await page.screenshot({ path: join(out, `${format}-beschlagen.png`) });
    }
    let hint = false;
    if (mobile) {
      await page.waitForFunction(() => window.hauch.pane.material.opacity > .88, null, { timeout: 11000 });
      hint = true;
    }
    await page.evaluate(() => window.__R2__.ctx.audio.unlock());
    // Hochkant ist nur der linke Fensterflügel sichtbar; unten steht der Stiefel.
    // Das ganze Herz passt in die obere linke Scheibe, ohne Rahmen oder Sprosse.
    const x = mobile ? .195 : .76, y = mobile ? .29 : .69;
    const rx = mobile ? .147 : .22, ry = mobile ? .17 : .19;
    const alpha = () => page.evaluate(([x, y]) => window.hauch.alpha(x, y), [x, y + ry]);
    const initial = await alpha();
    assert.ok(initial > 35, `zu wenig Hauch: ${initial}`);
    const xy = (u, v) => page.evaluate(([u, v]) => window.hauch.xy(u, v), [u, v]);
    const start = await xy(x, y + ry);
    const cdp = mobile ? await page.context().newCDPSession(page) : null;
    const touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] });
    if (mobile) await touch('touchStart', start);
    else { await page.mouse.move(start.x, start.y); await page.mouse.down(); }
    // Geschlossenes Herz: Pointerup liegt am Start und darf trotzdem kein Schlitten-Tap werden.
    const resolution = 36;
    for (let i = 1; i <= resolution; i++) {
      const t = 2 * Math.PI * i / resolution + Math.PI;
      const u = x + rx * Math.sin(t) ** 3;
      const v = y - ry * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17;
      const p = await xy(u, v);
      if (mobile) await touch('touchMove', p);
      else await page.mouse.move(p.x, p.y);
    }
    if (mobile) await touch('touchEnd');
    else await page.mouse.up();
    await page.waitForFunction(({ x, v, initial }) => window.hauch.alpha(x, v) < initial * .4,
      { x, v: y + ry, initial });
    const wiped = await alpha();
    const afterDrag = await page.evaluate(() => ({ taps: window.hauch.taps, sfx: window.hauch.sfx,
      calls: window.__R2__.ctx.renderer.info.render.calls }));
    assert.deepEqual(afterDrag.taps, ['breath']);
    assert.equal(afterDrag.sfx.length, 1);
    assert.ok(afterDrag.sfx[0].sources > 0, 'Rascheln muss mindestens eine Web-Audio-Quelle starten');
    if (gpu) await page.screenshot({ path: join(out, `${format}-herz.png`) });
    if (!gpu) {
      const tap = await xy(x, y - .12);
      if (mobile) await page.touchscreen.tap(tap.x, tap.y);
      else await page.mouse.click(tap.x, tap.y);
      await page.waitForFunction(() => window.__R2__.ctx.scene.getObjectByName('nikolaus-schlitten').visible);
      assert.deepEqual(await page.evaluate(() => window.hauch.taps), ['breath', 'window']);
      await page.waitForTimeout(20000);
      assert.equal(await alpha(), initial);
    }
    assert.deepEqual([...startupErrors, ...errors, ...pageErrors], []);
    console.log(JSON.stringify({ ok: true, input: mobile ? 'Touch 390×844' : 'Maus 1280×720', hint,
      maskAlpha: { initial, wiped, after20s: gpu ? undefined : await alpha() }, sfx: afterDrag.sfx,
      events: await page.evaluate(() => window.hauch.taps), calls: afterDrag.calls,
      gpu: gpu ? glRenderer : undefined, gpuEvents: gpuEvents.map(e => e.kind), errors: [] }));
    await page.close();
  }
} finally { await browser?.close(); srv.stop(); }
