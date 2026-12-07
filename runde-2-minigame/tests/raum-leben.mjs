// SwiftShader: echte Touch-Taps und Picker-Priorität; --gpu <Ordner>: Echtzeit-Bilder.
// Vorher npm run build; mit SHIPIT_PORT=18256 unter der gemeinsamen Testsperre starten.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { launch, preview } from './tools/browser.mjs';
import { watchGpuPage, waitForGpuPage } from './tools/gpu-page.mjs';

// --audio zusätzlich in einem Build mit Audio-Merge 1c06ba2 verwenden.
const checkAudio = process.argv.includes('--audio');
const gpu = process.argv[2] === '--gpu';
const out = process.argv[3] ?? '../_work/qa/r2-world-leben';
const srv = await preview();
let browser;
try {
  browser = await launch({ gpu });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, hasTouch: true });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  if (gpu) await watchGpuPage(page);
  await page.goto(srv.url + `?q=${gpu ? 'high' : 'low'}`);
  if (gpu) await waitForGpuPage(page);
  await page.waitForFunction(() => window.__SHIPIT_TUNE__?.renderer.info.render.calls > 0);
  const shot = async (name, clip) => {
    if (gpu) await page.screenshot({ path: `${out}/${name}.png`, clip });
  };
  if (gpu) mkdirSync(out, { recursive: true });

  const setup = await page.evaluate(checkAudio => {
    const { ctx } = window.__R2__, { camera, scene } = ctx;
    const fire = scene.getObjectByName('kamin'), boot = scene.getObjectByName('nikolausstiefel');
    const light = fire.children.find(o => o.isPointLight), fruit = boot.getObjectByName('mandarine');
    const particles = fire.getObjectByName('kamin-funken-rauch'), log = fire.getObjectByName('kamin-scheit');
    const taps = [], sfx = [];
    if (checkAudio) {
      const audio = ctx.audio, play = audio.sfx;
      audio.sfx = (name, opts) => {
        // Zähle tatsächlich gestartete Web-Audio-Quellen innerhalb des Effektaufrufs.
        const prototypes = [AudioBufferSourceNode.prototype, OscillatorNode.prototype];
        const starts = prototypes.map(proto => proto.start);
        let sources = 0;
        prototypes.forEach((proto, i) => { proto.start = function (...args) {
          sources++;
          return starts[i].apply(this, args);
        }; });
        try { play.call(audio, name, opts); }
        finally { prototypes.forEach((proto, i) => { proto.start = starts[i]; }); }
        sfx.push({ name, sources });
      };
    }
    ctx.events.on('room:tap', ({ id }) => taps.push(id));
    const point = (object, xyz) => {
      const p = object.localToWorld(camera.position.clone().set(...xyz)).project(camera);
      return { x: (p.x + 1) * innerWidth / 2, y: (1 - p.y) * innerHeight / 2 };
    };
    const clip = (object, a, b) => {
      const p = point(object, a), q = point(object, b);
      const x = Math.max(0, Math.floor(p.x)), y = Math.max(0, Math.floor(p.y));
      return { x, y, width: Math.min(innerWidth, Math.ceil(q.x)) - x, height: Math.min(innerHeight, Math.ceil(q.y)) - y };
    };
    const trace = { peakTilt: 0, peakPeelY: 0 };
    ctx.onFrame(() => {
      trace.peakTilt = Math.max(trace.peakTilt, Math.abs(boot.rotation.z));
      trace.peakPeelY = Math.max(trace.peakPeelY, fruit.position.y);
    });
    window.__roomLifeTest = { taps, sfx, fire, boot, light, fruit, particles, log, trace };
    return {
      fireplace: point(fire, [0, .34, .18]), boot: point(boot, [.03, .23, .06]),
      fireClip: clip(fire, [-.45, .78, .23], [.45, .08, .23]),
      bootClip: clip(boot, [-.19, .67, .15], [.50, -.04, .15]),
      calls: ctx.renderer.info.render.calls,
      idleY: particles.geometry.getAttribute('position').getY(0),
    };
  }, checkAudio);

  const sample = () => page.evaluate(() => {
    const { taps, sfx, light, log, particles, trace } = window.__roomLifeTest;
    return { taps, sfx, intensity: light.intensity, log: log.visible, logY: log.position.y,
      tilt: trace.peakTilt, peelY: trace.peakPeelY, sparkY: particles.geometry.getAttribute('position').getY(0),
      calls: window.__R2__.ctx.renderer.info.render.calls };
  });
  const tap = async ({ x, y }) => {
    assert(x > 0 && x < 1280 && y > 0 && y < 720, `Ziel außerhalb: ${x}, ${y}`);
    await page.touchscreen.tap(x, y);
  };
  await shot('funken-a', setup.fireClip);
  await page.waitForFunction(initialY =>
    window.__roomLifeTest.particles.geometry.getAttribute('position').getY(0) !== initialY,
  setup.idleY, { timeout: 30000 });
  await shot('funken-b', setup.fireClip);
  assert.notEqual((await sample()).sparkY, setup.idleY, 'Funken bewegen sich ohne Eingabe');

  // Relativ prüfen: Das Kaminlicht wurde in 029 (ed3305e) gedämpft, der Tap muss es sichtbar anheben.
  const idleLight = (await sample()).intensity;
  await tap(setup.fireplace);
  await page.waitForFunction(idle => window.__roomLifeTest.log.visible && window.__roomLifeTest.light.intensity > idle + .5,
    idleLight, { timeout: 30000 });
  const fire = await sample();
  assert.deepEqual(fire.taps, ['fireplace']);
  await page.waitForTimeout(230);
  await shot('funkenstoss', setup.fireClip);

  await shot('stiefel-ruhe', setup.bootClip);
  await tap(setup.boot);
  await page.waitForFunction(() => window.__roomLifeTest.trace.peakPeelY > .38 && window.__roomLifeTest.trace.peakTilt > .001);
  const boot = await sample();
  assert.deepEqual(boot.taps, ['fireplace', 'boot']);
  if (checkAudio) {
    assert.deepEqual(boot.sfx.map(effect => effect.name), ['fire', 'pop']);
    assert(boot.sfx.every(effect => effect.sources > 0), 'Beide Effekte starten Web-Audio-Quellen');
  }
  await page.waitForTimeout(140);
  await shot('stiefel-mandarine', setup.bootClip);
  await page.waitForFunction(() => {
    const { fruit, light, log } = window.__roomLifeTest;
    return fruit.position.y === .319 && light.intensity < 4.3 && log.position.y === .25;
  });
  const activeCalls = (await sample()).calls;
  assert(activeCalls < 200);

  // Das echte Puzzle-Päckchen hinter den Kamin auf denselben Sehstrahl setzen: L5 prüft Überlappung,
  // nicht bloß zwei getrennte Klickziele. Der Kamin ist näher an der Kamera.
  await page.evaluate(() => {
    const { ctx, world } = window.__R2__;
    const { fire } = window.__roomLifeTest;
    const gift = world.presents.find(p => p.id === 'puzzle');
    const hit = fire.localToWorld(ctx.camera.position.clone().set(0, .34, .18));
    gift.root.position.copy(ctx.camera.position).lerp(hit, 1.18);
    gift.root.position.y -= gift.size.y / 2;
    gift.root.updateMatrixWorld(true);
  });
  await tap(setup.fireplace);
  await page.waitForFunction(() => window.__R2__.ctx.state.current === 'game');
  assert.deepEqual((await sample()).taps, ['fireplace', 'boot']);
  // L4: separater Desktop-Hover und Hochkant-Kaltstart ohne Eingabe bis zum Puls.
  let hoverAndPulse;
  if (!gpu) {
    await page.reload();
    await page.waitForFunction(() => window.__SHIPIT_TUNE__?.renderer.info.render.calls > 0);
    await page.mouse.move(setup.boot.x, setup.boot.y);
    const cursor = await page.evaluate(() => window.__R2__.ctx.canvas.style.cursor);
    assert.equal(cursor, 'pointer');
    await page.waitForFunction(() => window.__R2__.ctx.scene.getObjectByName('nikolausstiefel').children[0].material.emissiveIntensity > .25);
    await page.mouse.move(setup.fireplace.x, setup.fireplace.y);
    await page.waitForFunction(() => window.__R2__.ctx.scene.getObjectByName('kamin').children.find(o => o.isPointLight).intensity > 3.1);  // seit 029: Ruhe ≤ 3,05 (2,85 + Flackern), Hover bis 3,42
    await page.mouse.move(640, 100);
    await page.waitForFunction(() => window.__R2__.ctx.scene.getObjectByName('nikolausstiefel').children[0].material.emissiveIntensity === 0);
    await page.close();
    const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    phone.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    phone.on('pageerror', e => errors.push(e.message));
    await phone.goto(srv.url + '?q=low');
    await phone.waitForFunction(() => window.__SHIPIT_TUNE__?.renderer.info.render.calls > 0);
    await phone.evaluate(() => {
      const { ctx } = window.__R2__;
      const material = ctx.scene.getObjectByName('nikolausstiefel').children[0].material;
      ctx.onFrame((_, t) => {
        if (material.emissiveIntensity > 0) window.__pulseAt ??= Math.round(t * 1000);
        else if (window.__pulseAt) window.__pulseEnded = true;
      });
    });
    await phone.waitForFunction(() => window.__pulseEnded, null, { timeout: 20000 });
    const touchPulseMs = await phone.evaluate(() => window.__pulseAt);
    assert(touchPulseMs >= 8000 && touchPulseMs < 8850);
    hoverAndPulse = { cursor, touchPulseMs };
  }
  const relevantErrors = errors.filter(e => !gpu || !/VALIDATE_STATUS/.test(e));
  assert.deepEqual(relevantErrors, []);
  console.log(JSON.stringify({ ok: true, gpu, calls: { start: setup.calls, afterTap: activeCalls },
    events: boot.taps, ...(checkAudio ? { sfx: boot.sfx } : {}), giftWinsOverlap: 'puzzle', sparksMoveWithoutInput: true,
    lightAfterTap: fire.intensity, bootTilt: boot.tilt, fruitHeight: boot.peelY, hoverAndPulse, errors: relevantErrors }));
} finally { await browser?.close(); srv.stop(); }
