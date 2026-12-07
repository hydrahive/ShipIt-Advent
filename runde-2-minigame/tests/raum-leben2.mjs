// npm run build; SHIPIT_PORT=18262 bash <absolute gemeinsame Sperre> node tests/raum-leben2.mjs
// Mit --gpu <Ordner>: dieselben echten Taps in Echtzeit, zusätzlich GPU-Bildbelege.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { launch, preview } from './tools/browser.mjs';
import { watchGpuPage, waitForGpuPage } from './tools/gpu-page.mjs';

const WAIT = 30000;
const clockStart = new Date('2026-12-07T12:00:00Z');
const clockPause = new Date('2026-12-07T12:05:00Z');
const gpu = process.argv[2] === '--gpu';
const out = process.argv[3];
if (gpu) await mkdir(out, { recursive: true });
const srv = await preview(Number(process.env.SHIPIT_PORT ?? 18262));
let browser;
try {
  browser = await launch({ gpu });
  for (const [label, width, height, isMobile] of [['desktop', 1280, 720, false], ['handy', 390, 844, true]]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile });
    page.setDefaultTimeout(WAIT);
    const errors = [], pageErrors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => pageErrors.push(e.message));
    if (gpu) await watchGpuPage(page);
    else await page.clock.install({ time: clockStart });
    await page.goto(srv.url + `?titel=0&q=${gpu && !isMobile ? 'high' : 'low'}`);
    await page.waitForFunction(() => window.__R2__?.ctx.state.current === 'room' && window.__R2__.ctx.renderer.info.render.calls > 0);
    const restore = gpu ? await waitForGpuPage(page) : [];
    const startupErrors = errors.splice(0);
    const setup = await page.evaluate(() => {
      const { ctx, world } = window.__R2__, { scene, camera, audio } = ctx;
      const box = scene.getObjectByName('musikspieluhr');
      const lights = scene.getObjectByName('fenster-lichterkette');
      const lid = box.getObjectByName('musikspieluhr-deckel');
      const figure = box.getObjectByName('musikspieluhr-nikolaus');
      const crank = box.getObjectByName('musikspieluhr-kurbel');
      const bulbs = lights.children.find(o => o.isInstancedMesh);
      const puzzle = world.presents.find(p => p.id === 'puzzle');
      const glass = scene.getObjectByName('nikolaus-fensterziel');
      const slide = scene.getObjectByName('nikolaus-schlitten');
      const taps = [], sfx = [], opens = [], bellCountsAtTap = [];
      ctx.events.on('room:tap', p => {
        taps.push(p.id);
        if (p.id === 'musicbox') bellCountsAtTap.push(sfx.filter(n => n.name === 'bell').length);
      });
      ctx.events.on('present:open', p => opens.push(p.id));
      let lastSound;
      const originalSfx = audio.sfx;
      audio.sfx = (name, opts) => {
        // SFX-Spy zählt neben Aufrufen auch tatsächlich gestartete Web-Audio-Oszillatoren.
        const start = OscillatorNode.prototype.start;
        let sources = 0;
        OscillatorNode.prototype.start = function (...args) {
          sources++;
          lastSound = { context: this.context, time: this.context.currentTime };
          return start.apply(this, args);
        };
        try { originalSfx.call(audio, name, opts); }
        finally { OscillatorNode.prototype.start = start; }
        sfx.push({ name, sources });
      };
      const point = (o, x, y, z) => {
        const p = o.localToWorld(camera.position.clone().set(x, y, z)).project(camera);
        return { x: (p.x + 1) * innerWidth / 2, y: (1 - p.y) * innerHeight / 2 };
      };
      const bulbPoint = index => {
        const matrix = bulbs.matrixWorld.clone();
        bulbs.getMatrixAt(index, matrix);
        return point(bulbs, matrix.elements[12], matrix.elements[13], matrix.elements[14]);
      };
      const gl = ctx.renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
      window.life2 = { lid, figure, crank, bulbs, taps, sfx, opens, slide, bellCountsAtTap,
        audioReady: () => !lastSound || lastSound.context.currentTime - lastSound.time >= .06 };
      return { musicbox: point(box, 0, .13, .117), lights: bulbPoint(4),
        glass: point(glass, -.25, .02, 0), puzzle: point(puzzle.root, 0, .1, 0),
        window: [point(lights, -.77, .83, 0), point(lights, .77, -.78, 0)],
        box: [point(box, -.32, .41, 0), point(box, .31, -.09, .08)], lamps: bulbs.count,
        calls: ctx.renderer.info.render.calls, renderer: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) };
    });
    for (const [name, { x, y }] of Object.entries({ musicbox: setup.musicbox, lights: setup.lights, glass: setup.glass, puzzle: setup.puzzle })) {
      assert(x > 0 && x < width && y > 0 && y < height, `${label}: ${name} ist im Ausschnitt (${x}, ${y})`);
    }
    assert.equal(setup.lamps, 36);
    if (gpu) {
      assert.match(setup.renderer, /Vulkan/);
      assert.doesNotMatch(setup.renderer, /SwiftShader|llvmpipe/);
      assert(startupErrors.every(e => restore.some(ev => ev.kind === 'restored') && /VALIDATE_STATUS/.test(e)), startupErrors.join('\n'));
    } else assert.deepEqual(startupErrors, []);
    const crop = ([a, b]) => {
      const x = Math.max(0, Math.floor(a.x) - 7), y = Math.max(0, Math.floor(a.y) - 7);
      return { x, y, width: Math.min(width, Math.ceil(b.x) + 7) - x, height: Math.min(height, Math.ceil(b.y) + 7) - y };
    };
    const clip = crop(setup.window);
    const shot = async (name, clip) => { if (gpu) await page.screenshot({ path: join(out, `${label}-${name}.png`), clip }); };
    const tap = ({ x, y }) => page.touchscreen.tap(x, y);
    const taps = () => page.evaluate(() => window.life2.taps);
    const modePower = () => page.evaluate(() => Math.max(...window.life2.bulbs.instanceColor.array));
    const sleighGone = () => page.waitForFunction(() => !window.life2.slide.visible, null, { timeout: WAIT });

    await sleighGone();
    await shot('start');
    await shot('fenster-warm', clip);
    const warm = await modePower();
    if (!gpu) await page.clock.pauseAt(clockPause);
    const tapBox = async count => {
      await tap(setup.musicbox);
      await page.waitForFunction(count => window.life2.bellCountsAtTap.length === count, count, { polling: 50 });
    };
    // Die Logik prüft alle Noten mit gleichmäßigem Takt. In Echtzeit überspringt
    // die Spieluhr bei Frame-Aussetzern absichtlich Noten (music-box.ts).
    // Web Audio läuft auch beim angehaltenen Playwright-Takt in Echtzeit weiter.
    const waitBox = async (predicate, description) => {
      if (gpu) return (await page.waitForFunction(predicate)).jsonValue();
      const deadline = Date.now() + WAIT;
      do {
        const value = await page.evaluate(predicate);
        if (value) return value;
        await page.waitForFunction(() => window.life2.audioReady(), null, { polling: 20, timeout: Math.max(1, deadline - Date.now()) });
        await page.clock.fastForward(100); // ein Frame; kleiner als der engste Notenabstand (232,5 ms)
      } while (Date.now() < deadline);
      assert.fail(description);
    };
    await tapBox(1);
    const opened = await waitBox(() => {
      const { lid, figure, crank } = window.life2;
      const frame = { lid: -lid.rotation.x, figure: figure.visible, spin: figure.rotation.y, crank: -crank.rotation.x, calls: window.__R2__.ctx.renderer.info.render.calls };
      return frame.lid > 0 && frame.figure && frame.spin > 0 && frame.crank > 0 ? frame : false;
    }, 'Spieluhr öffnet nicht');
    assert(opened.lid > 0 && opened.figure && opened.spin > 0 && opened.crank > 0, JSON.stringify(opened));
    await shot('spieluhr-offen');
    await shot('spieluhr-detail', crop(setup.box));
    const bells = () => page.evaluate(() => window.life2.sfx.filter(n => n.name === 'bell'));
    await waitBox(() => window.life2.sfx.filter(n => n.name === 'bell' && n.sources > 0).length >= 8, 'Weniger als acht vertonte Glockenschläge');
    const firstBells = await bells();
    assert(firstBells.length >= 8 && firstBells.filter(n => n.sources > 0).length >= 8, JSON.stringify(firstBells));
    const boxClosed = () => Math.abs(window.life2.lid.rotation.x) < .001 && !window.life2.figure.visible;
    await tapBox(2);
    await waitBox(boxClosed, 'Spieluhr stoppt nicht');
    const stoppedAt = await page.evaluate(() => window.life2.bellCountsAtTap[1]);
    assert.equal((await bells()).length, stoppedAt, 'Stoppt weitere Töne beim zweiten Tap');
    await tapBox(3);
    await waitBox(() => window.life2.figure.visible, 'Spieluhr startet nicht neu');
    await waitBox(boxClosed, 'Spieluhr schließt nicht automatisch');
    const fullBells = (await bells()).length - stoppedAt;
    assert.equal(fullBells, 18);
    if (!gpu) await page.clock.resume();

    for (const mode of ['funkeln', 'lauf', 'aus', 'warm']) {
      await tap(setup.lights);
      assert.equal((await taps()).at(-1), `lights:${mode}`);
      await page.waitForTimeout(100); // Reale Tap-Abstände; die Audio-Engine entprellt 55 ms.
      if (mode === 'aus') {
        await page.waitForFunction(() => Math.max(...window.life2.bulbs.instanceColor.array) < .15);
        assert(warm > 2);
        await sleighGone();
        await shot('fenster-aus', clip);
      }
    }
    const clicks = await page.evaluate(() => window.life2.sfx.filter(n => n.name === 'click'));
    assert.equal(clicks.length, 4);
    assert(clicks.every(n => n.sources > 0));
    await tap(setup.glass);
    assert.equal((await taps()).at(-1), 'window');
    await page.waitForFunction(() => window.life2.slide.visible);
    await tap(setup.puzzle);
    await page.waitForFunction(() => window.__R2__.ctx.state.current === 'game');
    await shot('paeckchen-offen');
    await page.evaluate(() => window.__R2__.close());
    await page.waitForFunction(() => window.__R2__.ctx.state.current === 'room');
    await sleighGone();
    await shot('rueckkehr');
    const sequence = await taps();
    assert.deepEqual(sequence, ['musicbox', 'musicbox', 'musicbox', 'lights:funkeln', 'lights:lauf', 'lights:aus', 'lights:warm', 'window']);
    assert.deepEqual(await page.evaluate(() => window.life2.opens), ['puzzle']);
    assert.deepEqual([...errors, ...pageErrors], []);
    if (label === 'desktop') assert(Math.max(setup.calls, opened.calls) < 200, `Draw Calls ${setup.calls}/${opened.calls}`);
    console.log(JSON.stringify({ format: `${width}×${height}`, taps: sequence, deckelBeiSichtbarerFigur: +opened.lid.toFixed(3),
      sfxVorStopp: firstBells.length, tatsaechlichVertont: firstBells.filter(n => n.sources > 0).length, sfxGanzerLauf: fullBells,
      lampen: setup.lamps, klicks: clicks.length, stoppt: true, autoSchliesst: true, fensterTap: true, puzzleTap: true,
      renderer: setup.renderer, calls: { closed: setup.calls, open: opened.calls }, startupEvents: restore.map(e => e.kind), errors }));
    await page.close();
  }
} finally { await browser?.close(); srv.stop(); }
