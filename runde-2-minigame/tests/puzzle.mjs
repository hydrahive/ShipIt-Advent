// Unter der Browser-Sperre mit gebautem dist/ ausführen. Optional: --gpu <Bildordner>.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { GOAL, distance, isSolvable, isSolved, shuffle, slide } from '../src/games/puzzle/board.ts';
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
  await page.goto(`${srv.url}?q=${quality}`);
  await page.waitForFunction(() => window.__SHIPIT_TUNE__?.renderer.info.render.calls > 0);
};
const openPuzzle = async page => {
  await page.evaluate(() => window.__R2__.open('puzzle'));
  await page.locator('.pz-board:not(.pz-loading)').waitFor();
};
const solve = page => page.evaluate(() => window.__R2_DEBUG__.solve());
const checkLayout = async page => assert(await page.locator('.pz').evaluate(root => {
  const r = root.getBoundingClientRect(), controls = root.querySelector('.pz-controls').getBoundingClientRect();
  const board = root.querySelector('.pz-board').getBoundingClientRect();
  return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight
    && controls.bottom <= r.bottom + 1 && board.y + board.height <= controls.y + 1
    && board.width >= 180 && Math.abs(board.width - board.height) <= 1
    && document.documentElement.scrollHeight <= innerHeight;
}), 'Panel samt quadratischem Feld muss ohne Scrollen passen');

try {
  browser = await launch({ gpu });
  if (gpu) {
    for (const [view, width, height, touch] of [['desktop', 1280, 720, false], ['handy', 360, 640, true]]) {
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
      await watchGpuPage(page);
      await load(page, touch ? 'low' : 'high');
      const gpuEvents = await waitForGpuPage(page);
      const renderer = await page.evaluate(() => {
        const gl = window.__SHIPIT_TUNE__.renderer.getContext();
        const debug = gl.getExtension('WEBGL_debug_renderer_info');
        return debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
      });
      assert(renderer && !/SwiftShader|llvmpipe|lavapipe|software/i.test(renderer), `Keine Hardware-GPU: ${renderer}`);
      await openPuzzle(page);
      await checkLayout(page);
      await page.screenshot({ path: `${out}/${view}-offen.png` });
      assert(await solve(page));
      await page.locator('.pz-cheer:not([hidden])').waitFor();
      await page.waitForTimeout(760);
      await page.screenshot({ path: `${out}/${view}-loesung.png` });
      console.log(`${view} ${width}×${height}: ${renderer}; GPU-Ereignisse: ${gpuEvents.map(event => event.kind).join(', ') || 'keine'}`);
      await page.close();
    }
  } else {
    const page = await browser.newPage({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });
    const titles = ['Nikolaus', 'Winterwald', 'Schneedorf', 'Sternennacht'];
    await page.route('**/puzzle/bilder.json', route => route.fulfill({ json: titles.map((title, i) => ({ title, file: `test-${i}.png` })) }));
    // Vier bewusst einfache Fake-Motive, ausschließlich im Test bereitgestellt.
    await page.route('**/puzzle/test-*.png', route => route.fulfill({
      contentType: 'image/svg+xml',
      body: `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="hsl(${Number(/test-(\d)/.exec(route.request().url())[1]) * 90},40%,40%)"/></svg>`,
    }));
    await load(page, 'low');
    await openPuzzle(page);
    await checkLayout(page);
    const caption = page.locator('.pz-caption');
    assert.equal(await caption.textContent(), titles[0]);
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
    const best = await page.evaluate(() => window.__R2__.progress.best('puzzle'));
    assert.equal(best.moves, 5);
    assert(best.ms >= 1000);
    assert.notEqual(await page.locator('.pz-best').textContent(), '–');
    for (const title of titles.slice(1)) {
      await page.locator('.pz-again').tap();
      await page.waitForFunction(expected => document.querySelector('.pz-caption')?.textContent === expected, title);
      assert.equal(await page.locator('.pz-moves').textContent(), '0');
      assert(await solve(page));
    }
    await page.locator('.pz-again').tap();
    await page.waitForFunction(expected => document.querySelector('.pz-caption')?.textContent === expected, titles[0]);
    await page.getByRole('button', { name: 'Schließen' }).tap();
    await page.waitForFunction(() => window.__R2__.ctx.state.current === 'room');
    assert.equal(await page.evaluate(() => window.__R2_DEBUG__), undefined);
    await load(page, 'low');
    await openPuzzle(page);
    assert.equal(await caption.textContent(), titles[1]);
    assert.equal((await page.evaluate(() => window.__R2__.progress.best('puzzle'))).moves, 1);
    console.log('Touch 360×640: ungültiger Tap ignoriert, 3 echte Taps + 1 Wisch, Vorschau, Sieg, Nochmal, Schließen und Debug-Cleanup bestanden. 4 Testmotive rotieren mit persistenter Reihenfolge; getrennte Bestwerte bestätigt.');
  }
} finally { await browser?.close(); srv.stop(); }
