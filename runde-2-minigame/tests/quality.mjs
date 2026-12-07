// GPU, Echtzeit. Vorher npm run build; unter mit-sperre.sh ausführen.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { launch, preview } from './tools/browser.mjs';
import { watchGpuPage, waitForGpuPage } from './tools/gpu-page.mjs';

const out = process.argv[2];
assert(out, 'Bildordner angeben');
mkdirSync(out, { recursive: true });
const srv = await preview(Number(process.env.SHIPIT_PORT ?? 18261));
const views = [
  { name: 'desktop', width: 1280, height: 720, touch: false, dpr: 2, auto: 'high' },
  { name: 'handy', width: 390, height: 844, touch: true, dpr: 3, auto: 'low' },
];
const levels = [
  { level: 'low', label: 'Niedrig', ratio: 1, shadows: true, shadowMap: 512, snow: 77, post: false },
  { level: 'medium', label: 'Mittel', ratio: 1.5, shadows: true, shadowMap: 1024, snow: 122, post: true },
  { level: 'high', label: 'Hoch', ratio: 2, shadows: true, shadowMap: 1024, snow: 174, post: true },
];
const stats = page => page.evaluate(async () => {
  const { ctx } = window.__R2__;
  const { renderer, scene } = ctx;
  const draw = renderer.render;
  const post = await new Promise(resolve => {
    renderer.render = function (nextScene, camera) {
      if (nextScene === scene) {
        renderer.render = draw;
        resolve(renderer.getRenderTarget() !== null); // Welt in Composer-Ziel statt direkt auf Canvas.
      }
      return draw.call(this, nextScene, camera);
    };
  });
  const particles = [];
  scene.getObjectByName('winterfenster').traverse(obj => {
    if (obj.isPoints && obj.geometry.hasAttribute('aBrightness')) particles.push(obj);
  });
  if (particles.length !== 1) throw Error(`Fensterschnee nicht eindeutig: ${particles.length}`);
  let shadowMap = 0;   // Größe der Schattenkarte des Keylights (025: low = 512, sonst 1024)
  scene.traverse(obj => { if (obj.isDirectionalLight && obj.castShadow) shadowMap = obj.shadow.mapSize.x; });
  return { level: ctx.quality.level, ratio: renderer.getPixelRatio(), shadows: renderer.shadowMap.enabled, shadowMap,
    snow: particles[0].geometry.drawRange.count, post, calls: renderer.info.render.calls };
});
const finaleStats = page => page.evaluate(() => {
  const { scene } = window.__R2__.ctx;
  const snow = scene.getObjectByName('tree-finale-snow');
  const star = scene.getObjectByName('tree-star');
  return { snow: snow.visible ? snow.geometry.drawRange.count : 0, star: star.material.emissiveIntensity };
});
const screenshot = (page, file) => page.screenshot({ path: join(out, file), scale: 'css' });
const state = (page, value) => page.waitForFunction(value => window.__R2__.ctx.state.current === value, value);
const quality = page => page.locator('#r2-quality-toggle');
const stable = async page => {
  const events = await waitForGpuPage(page);
  const gpu = await page.evaluate(() => {
    const gl = window.__R2__.ctx.renderer.getContext();
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    return debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
  });
  assert(gpu && !/SwiftShader|llvmpipe|lavapipe|software/i.test(gpu), `Keine Hardware-GPU: ${gpu}`);
  return { gpu, events: events.map(event => event.kind) };
};
async function createPage(browser, { width, height, dpr, touch }) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: dpr, hasTouch: touch, isMobile: touch });
  const errors = [];
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', error => errors.push(error.message));
  await watchGpuPage(page);
  return { page, errors };
}
const assertNoErrors = errors => assert.deepEqual(errors.filter(error => !/VALIDATE_STATUS/.test(error)), []);
async function titleFits(page) {
  await page.locator('.r2-title[open] img').evaluate(image => image.decode());
  assert(await page.locator('.r2-title-card').evaluate(el => {
    const r = el.getBoundingClientRect();
    return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && el.scrollWidth <= el.clientWidth &&
      document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight;
  }), 'Titelkarte muss ohne Scrollen passen');
}

let browser;
try {
  browser = await launch({ gpu: true });
  for (const view of views) {
    const { name, touch, dpr } = view;
    const { page, errors } = await createPage(browser, view);
    const activate = locator => touch ? locator.tap() : locator.click();
    await page.goto(`${srv.url}?titel=1`);
    const device = await stable(page);
    const auto = (await stats(page)).level;
    assert.equal(auto, view.auto);
    console.log(JSON.stringify({ name, dpr, auto, ...device }));
    await titleFits(page);
    await screenshot(page, `${name}-titel.png`);
    const noCopy = await page.addStyleTag({ content: '.r2-title-copy, .r2-title-card button { visibility: hidden }' });
    await screenshot(page, `${name}-titel-nurbild.png`);
    await noCopy.evaluate(style => style.remove());
    await page.evaluate(() => {
      const Original = window.AudioContext;
      window.AudioContext = class extends Original {
        constructor(...args) { super(...args); window.titleAudio = this; }
      };
      const title = document.querySelector('.r2-title');
      let start;
      title.addEventListener('transitionend', event => {
        if (event.target === title && !event.pseudoElement && event.propertyName === 'opacity') {
          window.titleFade = Math.round(event.elapsedTime * 1000);
        }
      });
      const observer = new MutationObserver(() => {
        if (title.isConnected) { if (title.classList.contains('r2-title-leaving')) start ??= performance.now(); }
        else { window.titleRemoval = Math.round(performance.now() - start); observer.disconnect(); }
      });
      observer.observe(title, { attributes: true, attributeFilter: ['class'] });
      observer.observe(title.parentElement, { childList: true });
    });
    if (touch) await activate(page.getByRole('button', { name: /Tippen zum Starten/ }));
    else await page.keyboard.press('Enter');
    await page.locator('.r2-title').waitFor({ state: 'detached' });
    await page.waitForFunction(() => window.titleAudio?.state === 'running');
    const { fade, removal } = await page.evaluate(() => ({ fade: window.titleFade, removal: window.titleRemoval }));
    assert(fade > 0 && fade <= 600 && removal <= 600, `Titel-Fade/Entfernung: ${fade}/${removal} ms`);
    console.log(`${name}: Titel passt; ${touch ? 'Touch' : 'Enter'} startet Audio; Fade ${fade} ms, Dialog nach ${removal} ms entfernt.`);

    for (const { label, ...expected } of levels) {
      await activate(quality(page));
      await activate(page.getByRole('button', { name: label, exact: true }));
      if (!touch) await page.mouse.move(view.width / 2, view.height / 2);
      await page.waitForTimeout(500);
      await page.waitForFunction(() => !window.__R2__.ctx.scene.getObjectByName('nikolaus-schlitten')?.visible);
      const { calls, ...actual } = await stats(page);
      console.log(JSON.stringify({ name, ...actual, calls }));
      assert.deepEqual(actual, expected);
      if (!touch) {
        assert(calls < 200, `Draw Calls: ${calls}`);
        await screenshot(page, `${name}-${expected.level}.png`);
      }
    }

    if (touch) {
      // N4-Beleg exakt nach dem Debug-Hook. G7-Auslösung anschließend unabhängig prüfen.
      await activate(quality(page));
      await activate(page.getByRole('button', { name: 'Niedrig', exact: true }));
      await page.waitForTimeout(250);
      const before = await finaleStats(page);
      await screenshot(page, 'handy-vor-finale.png');
      await page.evaluate(() => window.__R2__.finale());
      await page.waitForTimeout(3000);
      await page.locator('.r2-finale').waitFor({ state: 'visible' });
      assert(await page.locator('.r2-finale button').evaluate(el => parseFloat(getComputedStyle(el).fontSize)) >= 18);
      const during = await finaleStats(page);
      assert(during.star > before.star && during.snow === 100);
      console.log(JSON.stringify({ finale: 'Hook nach 3 s', before, during }));
      await screenshot(page, 'handy-finale.png');
      await activate(page.getByRole('button', { name: 'Grußkarte schließen' }));
      await page.locator('.r2-finale').waitFor({ state: 'hidden' });
      await page.goto(srv.url);
      await stable(page);
      assert.equal((await stats(page)).level, 'low');
      await page.evaluate(() => {
        const { progress, ctx } = window.__R2__;
        for (const id of ['memory', 'simon', 'catch', 'boots']) progress.record(id, { score: 1 });
        window.finaleEvents = [];
        ctx.events.on('finale:start', () => window.finaleEvents.push(ctx.state.current));
        void window.__R2__.open('puzzle');
      });
      await state(page, 'game');
      assert(!(await quality(page).isVisible()));
      await page.locator('.pz-board:not(.pz-loading)').waitFor();
      assert(await page.evaluate(() => window.__R2_DEBUG__.solve()));
      assert.deepEqual(await page.evaluate(() => window.finaleEvents), []);
      await activate(page.getByRole('button', { name: 'Schließen', exact: true }));
      await page.locator('.r2-finale').waitFor({ state: 'visible' });
      assert(await quality(page).isVisible());
      const automatic = await finaleStats(page);
      assert.deepEqual(await page.evaluate(() => window.finaleEvents), ['room']);
      assert(automatic.star > before.star && automatic.snow === 100);
      await screenshot(page, 'handy-finale-letztes-spiel.png');
      await page.locator('.r2-finale').waitFor({ state: 'hidden', timeout: 9500 });
      console.log(JSON.stringify({ finale: 'Letztes Spiel gelöst + geschlossen; genau 1 Event in room; Karte blendet nach 8 s aus', ...automatic }));
    } else {
      await activate(quality(page));
      await activate(page.getByRole('button', { name: 'Mittel', exact: true }));
      await page.goto(srv.url);
      await stable(page);
      assert.equal((await stats(page)).level, 'medium');
      assert.equal(await page.locator('.r2-title').count(), 0);
      await page.goto(`${srv.url}?q=low`);
      await stable(page);
      assert.equal((await stats(page)).level, 'low');
      assert.equal(await page.evaluate(() => localStorage.getItem('r2:quality')), 'medium');
      console.log('Desktop: Mittel bleibt nach Neuladen; URL ?q=low übersteuert, ohne die Wahl zu überschreiben; webdriver ohne Titel.');
    }
    assertNoErrors(errors);
    console.log(`${name}: keine Anwendungsfehler in der Konsole.`);
    await page.close();
  }
  const { page, errors } = await createPage(browser, { width: 360, height: 640, dpr: 1, touch: true });
  await page.goto(`${srv.url}?titel=1`);
  await stable(page);
  await titleFits(page);
  await screenshot(page, 'handy-360-titel.png');
  assertNoErrors(errors);
  await page.close();
  for (const [a, b] of [['low', 'medium'], ['medium', 'high'], ['low', 'high']]) {
    const result = execFileSync('python3', ['tests/tools/kachel.py', join(out, `desktop-${a}.png`), join(out, `desktop-${b}.png`), '--max', '255'], { encoding: 'utf8' });
    assert(Number(/Kachel-Maximum ([\d.]+)/.exec(result)?.[1]) > 0);
    console.log(`${a} → ${b}: ${result.split('\n')[0]}`);
  }
} finally {
  await browser?.close();
  srv.stop();
}
