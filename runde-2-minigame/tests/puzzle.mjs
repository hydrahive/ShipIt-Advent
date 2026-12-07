// Unter der Browser-Sperre mit gebautem dist/ ausführen. Optional: --gpu <Bildordner>.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { GOAL, STAGE_STEPS, distance, isSolvable, isSolved, shuffle, slide } from '../src/games/puzzle/board.ts';
import { launch, preview } from './tools/browser.mjs';
import { watchGpuPage, waitForGpuPage } from './tools/gpu-page.mjs';

let seed = 0xdec7;
const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
const unique = new Set();
function inversions(board) {
  let n = 0;
  for (let i = 0; i < board.length; i++) for (let j = i + 1; j < board.length; j++) {
    if (board[j] !== 8 && board[i] !== 8 && board[i] > board[j]) n++;
  }
  return n;
}
for (let i = 0; i < 200; i++) {
  const board = shuffle(random);
  assert.deepEqual([...board].sort(), GOAL);
  assert(!isSolved(board));
  assert.equal(inversions(board) % 2, 0);
  assert(isSolvable(board));
  unique.add(board.join(''));
}
assert(unique.size > 190);
// Stufe 1: wenige Mischzüge, immer lösbar und nie schon gelöst (Lösungsjubel soll erlebbar sein).
for (let i = 0; i < 200; i++) {
  const board = shuffle(random, STAGE_STEPS[0]);
  assert(!isSolved(board) && isSolvable(board));
  assert(board.reduce((sum, tile, pos) => sum + (tile === 8 ? 0 : distance(tile, pos)), 0) <= STAGE_STEPS[0]);
}
assert(!isSolvable([1, 0, ...GOAL.slice(2)]));
assert.equal(distance(2, 3), 3);
const near = [...GOAL];
assert(!slide(near, 0));
assert(slide(near, 7) && slide(near, 7) && isSolved(near));
console.log(`Mischungen: 200/200 lösbar und nicht gelöst (${unique.size} verschiedene); ungültige Parität erkannt.`);

const gpu = process.argv[2] === '--gpu';
const out = process.argv[3];
if (gpu) { assert(out, 'Bildordner fehlt'); mkdirSync(out, { recursive: true }); }
const srv = await preview();
let browser;
const button = (page, tile) => page.locator(`.pz-tile[data-tile="${tile}"]`);
const tilePosition = button => button.evaluate(el => {
  const [, x, y] = /translate\((\d+)%, (\d+)%\)/.exec(el.style.transform);
  return Number(x) / 100 + 3 * Number(y) / 100;
});
const waitMoves = (page, n) => page.waitForFunction(count => document.querySelector('.pz-moves')?.textContent === String(count), n);
const load = async (page, quality) => {
  await page.goto(`${srv.url}?q=${quality}&titel=0`);
  await page.waitForFunction(() => window.__SHIPIT_TUNE__?.renderer.info.render.calls > 0);
};
const watchErrors = page => {
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  return errors;
};
const openPuzzle = async (page, touch = true) => {
  const { x, y } = await page.evaluate(() => {
    const { world, ctx } = window.__R2__;
    const point = world.presents.find(p => p.id === 'puzzle').root.getWorldPosition(ctx.camera.position.clone());
    point.y += .10;
    point.project(ctx.camera);
    return { x: (point.x + 1) / 2 * innerWidth, y: (1 - point.y) / 2 * innerHeight };
  });
  if (touch) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
  await page.waitForFunction(() => window.__R2__.ctx.state.current === 'game');
  await page.locator('.pz-board:not(.pz-loading)').waitFor();
};
const puzzleStar = page => page.evaluate(() => {
  const { world, progress } = window.__R2__;
  return progress.done('puzzle') && world.presents.find(p => p.id === 'puzzle').root.getObjectByName('stern').visible;
});
const next = page => page.getByRole('button', { name: 'Nächstes Bild' });
const pictures = JSON.parse(readFileSync(new URL('../public/puzzle/bilder.json', import.meta.url), 'utf8'));
const checkPicture = async (page, index) => {
  const picture = pictures[index];
  const count = `Bild ${index + 1} von ${pictures.length}`;
  await page.waitForFunction(({ title, count }) => document.querySelector('.pz-caption')?.textContent === title
    && document.querySelector('.pz-count')?.textContent === count, { title: picture.title, count });
  assert.match(await page.locator('.pz-board').evaluate(el => el.style.getPropertyValue('--pz-picture')), new RegExp(picture.file));
  // Aufgelöste Adresse prüfen (relative url() in CSS-Variablen zeigte auf assets/puzzle/… → kein Bild).
  const resolved = await page.locator('.pz-tile').first().evaluate(el => /url\("(.*)"\)/.exec(getComputedStyle(el).backgroundImage)?.[1]);
  assert.equal(new URL(resolved).pathname, new URL(`puzzle/${picture.file}`, srv.url).pathname, `Bildpfad falsch: ${resolved}`);
  assert(await page.evaluate(async src => { const img = new Image(); img.src = src; await img.decode(); return img.naturalWidth > 100; }, resolved));
  assert.equal(await page.locator('.pz-dots i').count(), pictures.length);
  assert.equal(await page.locator('.pz-dots i').nth(index).getAttribute('class'), 'pz-current');
};
const solve = page => page.evaluate(() => window.__R2_DEBUG__.solve());
const checkLayout = async page => assert(await page.locator('.pz').evaluate(root => {
  const r = root.getBoundingClientRect(), controls = root.querySelector('.pz-controls').getBoundingClientRect();
  const board = root.querySelector('.pz-board').getBoundingClientRect();
  const footer = root.querySelector('.pz-footer').getBoundingClientRect();
  return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight
    && controls.bottom <= r.bottom + 1 && board.bottom <= footer.top + 1
    && board.width >= 180 && Math.abs(board.width - board.height) <= 1
    && document.documentElement.scrollHeight <= innerHeight;
}), 'Panel samt quadratischem Feld muss ohne Scrollen passen');

try {
  browser = await launch({ gpu });
  if (gpu) {
    for (const [view, width, height, touch] of [['desktop', 1280, 720, false], ['handy', 390, 844, true], ['klein', 360, 640, true]]) {
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
      const errors = watchErrors(page);
      await watchGpuPage(page);
      await load(page, touch ? 'low' : 'high');
      const gpuEvents = await waitForGpuPage(page);
      const info = await page.evaluate(() => {
        const renderer = window.__SHIPIT_TUNE__.renderer, gl = renderer.getContext();
        const debug = gl.getExtension('WEBGL_debug_renderer_info');
        return { gpu: debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL), calls: renderer.info.render.calls };
      });
      assert(info.gpu && !/SwiftShader|llvmpipe|lavapipe|software/i.test(info.gpu), `Keine Hardware-GPU: ${info.gpu}`);
      if (!touch) assert(info.calls < 200);
      await openPuzzle(page, touch);
      await checkPicture(page, 0);
      await checkLayout(page);
      await page.screenshot({ path: `${out}/${view}-offen.png` });
      const cdp = await page.context().newCDPSession(page);
      const epoch = await page.evaluate(() => {
        const start = performance.now();
        if (!window.__R2_DEBUG__.solve()) throw Error('Lösen fehlgeschlagen');
        return start;
      });
      for (const [label, ms] of [['0', 0], ['0800', 800], ['2000', 2000], ['ergebnis', 2460]]) {
        if (ms > 0) await page.waitForFunction(target => performance.now() >= target, epoch + ms);
        const now = await page.evaluate(start => Math.round(performance.now() - start), epoch);
        const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
        writeFileSync(`${out}/${view}-loesung-${label}.png`, Buffer.from(shot.data, 'base64'));
        console.log(`${view}: Lösung ${label} aufgenommen bei ~${now} ms`);
      }
      await next(page).waitFor();
      await checkLayout(page);
      if (touch) await next(page).tap();
      else await next(page).click();
      await checkPicture(page, 1);
      await page.waitForTimeout(330);
      await page.screenshot({ path: `${out}/${view}-naechstes-bild.png` });
      await page.getByRole('button', { name: 'Schließen' }).click();
      await page.waitForFunction(() => window.__R2__.ctx.state.current === 'room');
      assert(await puzzleStar(page));
      if (view !== 'klein') {
        await page.evaluate(() => {
          const { progress } = window.__R2__;
          progress.reset();
          for (const [id, result] of [['memory', { moves: 8 }], ['simon', { score: 5 }], ['catch', { score: 6 }]]) progress.record(id, result);
        });
        await page.reload();
        await waitForGpuPage(page);
        const stars = await page.evaluate(() => {
          const { world, ctx } = window.__R2__;
          const positions = {};
          for (const p of world.presents) {
            const star = p.root.getObjectByName('stern');
            if (!star.visible) continue;
            const point = star.getWorldPosition(ctx.camera.position.clone()).project(ctx.camera);
            positions[p.id] = [Math.round((point.x + 1) / 2 * innerWidth), Math.round((1 - point.y) / 2 * innerHeight)];
          }
          return { calls: ctx.renderer.info.render.calls, ids: Object.keys(positions), positions };
        });
        assert.deepEqual(stars.ids.sort(), ['catch', 'memory', 'simon']);
        if (!touch) assert(stars.calls < 200);
        console.log(`${view}: ${stars.calls} Draw Calls, 3 Sterne aus localStorage ${JSON.stringify(stars.positions)}`);
        await page.screenshot({ path: `${out}/${view}-sterne.png` });
      }
      assert.deepEqual(errors.filter(e => !/VALIDATE_STATUS/.test(e)), []);
      console.log(`${view} ${width}×${height}: ${info.gpu}; ${info.calls} Draw Calls ohne Sterne; GPU-Ereignisse: ${gpuEvents.map(event => event.kind).join(', ') || 'keine'}`);
      await page.close();
    }
  } else {
    const page = await browser.newPage({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });
    const errors = watchErrors(page);
    assert(pictures.length >= 4);
    await load(page, 'low');
    await openPuzzle(page);
    await checkLayout(page);
    await checkPicture(page, 0);
    // Tests zur Bestwertlogik: schneller mit mehr Zügen darf den Zugrekord nicht ersetzen (und umgekehrt).
    assert.deepEqual(await page.evaluate(() => {
      const p = window.__R2__.progress;
      p.record('memory', { moves: 9, ms: 1900 });
      p.record('memory', { moves: 12, ms: 1300 });
      p.record('memory', { moves: 5, ms: 6900 });
      return p.best('memory');
    }), { moves: 5, ms: 1300 });
    const invalid = page.locator('.pz-tile[aria-disabled=true]').first();
    await invalid.tap({ force: true });
    assert.equal(await page.locator('.pz-moves').textContent(), '0');
    const nextTile = () => page.locator('.pz-tile[aria-disabled=false]').first().getAttribute('data-tile');
    for (let n = 1; n <= 3; n++) {
      const selected = button(page, await nextTile());
      const before = await tilePosition(selected);
      await selected.tap();
      await waitMoves(page, n);
      assert.equal(distance(before, await tilePosition(selected)), 1);
    }
    const swiped = button(page, await nextTile());
    const from = await tilePosition(swiped);
    const slots = await Promise.all(GOAL.slice(0, 8).map(tile => tilePosition(button(page, tile))));
    const gap = GOAL.find(pos => !slots.includes(pos));
    const box = await page.locator('.pz-board').boundingBox();
    const center = pos => ({ x: box.x + (pos % 3 + .5) * box.width / 3, y: box.y + (Math.floor(pos / 3) + .5) * box.height / 3 });
    await page.waitForTimeout(130);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [center(from)] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [center(gap)] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await waitMoves(page, 4);
    assert.equal(await tilePosition(swiped), gap);
    await page.locator('.pz-peek').tap();
    await page.locator('.pz-previewing').waitFor();
    await page.locator('.pz-previewing').waitFor({ state: 'detached' });
    await page.waitForFunction(() => document.querySelector('.pz-time')?.textContent !== '0:00');
    assert(await solve(page));
    assert(!(await solve(page)), 'Doppellösung darf keinen neuen Sieg melden');
    await waitMoves(page, 5);
    await page.locator('.pz-cheer:not([hidden])').waitFor();
    await next(page).waitFor();
    await checkLayout(page);
    const best = await page.evaluate(() => window.__R2__.progress.best('puzzle'));
    assert.equal(best.moves, 5);
    assert(best.ms >= 1000);
    assert.notEqual(await page.locator('.pz-best').textContent(), '–');
    let changed = 0;
    for (let i = 1; i <= pictures.length; i++) {
      await next(page).tap();
      await checkPicture(page, i % pictures.length);
      assert.equal(await page.locator('.pz-moves').textContent(), '0');
      if (i < pictures.length) assert(await solve(page));
      changed++;
    }
    await page.getByRole('button', { name: 'Schließen' }).tap();
    await page.waitForFunction(() => window.__R2__.ctx.state.current === 'room');
    assert.equal(await page.evaluate(() => window.__R2_DEBUG__), undefined);
    assert(await puzzleStar(page));
    await page.reload();
    await page.waitForFunction(() => window.__SHIPIT_TUNE__?.renderer.info.render.calls > 0);
    assert(await puzzleStar(page));
    await openPuzzle(page);
    await checkPicture(page, 1);
    assert.equal((await page.evaluate(() => window.__R2__.progress.best('puzzle'))).moves, 1);
    assert.deepEqual(errors, []);
    console.log(`Touch 360×640: echtes Päckchen, ungültiger Tap ignoriert, 3 echte Taps + 1 Wisch, Vorlage, Nikolaus sichtbar, ${changed}× Nächstes Bild mit neuem Titel/Bildzähler, Ergebnis ohne Scrollen. Stern nach Schließen und Reload sichtbar; Motivfolge und getrennte Bestwerte persistent. 0 Konsolenfehler.`);

  }
} finally { await browser?.close(); srv.stop(); }
