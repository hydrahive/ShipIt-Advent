// Nach dem Build unter mit-sperre.sh ausführen; --gpu <Ordner> nimmt Hardware-Bildbelege auf.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { launch, preview } from './tools/browser.mjs';
import { watchGpuPage, waitForGpuPage } from './tools/gpu-page.mjs';

const gpu = process.argv[2] === '--gpu';
const out = process.argv[3];
if (gpu) { assert(out, 'Bildordner fehlt'); mkdirSync(out, { recursive: true }); }
const srv = await preview(Number(process.env.SHIPIT_PORT ?? 18253));
let browser;
const cards = page => page.locator('.mem-card');
const solve = page => page.evaluate(() => window.__R2_DEBUG__.solve());
const open = async page => {
  await page.evaluate(() => window.__R2__.open('memory'));
  await page.waitForFunction(() => window.__R2__.ctx.state.current === 'game');
};
const tapPresent = async page => {
  const { x, y } = await page.evaluate(() => {
    const { world, ctx } = window.__R2__;
    const present = world.presents.find(present => present.id === 'memory');
    const p = present.root.getWorldPosition(ctx.camera.position.clone());
    p.y += 0.1;
    p.project(ctx.camera);
    return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight };
  });
  await page.touchscreen.tap(x, y);
  await page.waitForFunction(() => window.__R2__.ctx.state.current === 'game');
  await page.getByRole('heading', { name: 'Nikolaus-Memory' }).waitFor();
};
const load = async (page, quality) => {
  await page.goto(`${srv.url}?q=${quality}`);
  await page.waitForFunction(() => window.__SHIPIT_TUNE__?.renderer.info.render.calls > 0);
};
const close = async page => {
  await page.getByRole('button', { name: 'Schließen' }).tap();
  await page.waitForFunction(() => window.__R2__.ctx.state.current === 'room');
  assert.equal(await page.evaluate(() => window.__R2_DEBUG__), undefined);
};
const watchErrors = page => {
  const errors = [];
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', error => errors.push(error.message));
  return errors;
};
const checkLayout = async page => {
  const report = await page.locator('.mem').evaluate(root => {
    const panel = root.closest('.r2-panel').getBoundingClientRect();
    const board = root.querySelector('.mem-board').getBoundingClientRect();
    const controls = root.querySelector('.mem-controls').getBoundingClientRect();
    const card = root.querySelector('.mem-card').getBoundingClientRect();
    return {
      viewport: [innerWidth, innerHeight], panel: [panel.width, panel.height], card: [card.width, card.height],
      scrollHeight: document.documentElement.scrollHeight,
      fits: panel.left >= 0 && panel.right <= innerWidth && panel.top >= 0 && panel.bottom <= innerHeight &&
        Math.abs(board.width - board.height) <= 1 && board.bottom <= controls.top && controls.bottom <= panel.bottom &&
        card.width >= 44 && card.height >= 44 && document.documentElement.scrollHeight <= innerHeight,
    };
  });
  assert(report.fits, `Panel muss ohne Scrollen passen: ${JSON.stringify(report)}`);
  return report;
};
const deck = async page => cards(page).evaluateAll(list => list.map(card => card.dataset.motif));
const waitCount = (page, state, count) => page.waitForFunction(([s, n]) =>
  document.querySelectorAll(`.mem-card[data-state="${s}"]`).length === n, [state, count]);

try {
  browser = await launch({ gpu });
  if (gpu) {
    for (const [view, width, height, touch] of [['desktop', 1280, 720, false], ['handy', 360, 640, true]]) {
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
      const errors = watchErrors(page);
      await watchGpuPage(page);
      await load(page, touch ? 'low' : 'high');
      const events = await waitForGpuPage(page);
      const renderer = await page.evaluate(() => {
        const gl = window.__SHIPIT_TUNE__.renderer.getContext();
        const debug = gl.getExtension('WEBGL_debug_renderer_info');
        return debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
      });
      assert(renderer && !/SwiftShader|llvmpipe|lavapipe|software/i.test(renderer), `Keine Hardware-GPU: ${renderer}`);
      await open(page);
      const layout = await checkLayout(page);
      await page.screenshot({ path: `${out}/${view}-offen.png` });
      const order = await deck(page);
      const second = order.findIndex((motif, i) => i > 0 && motif === order[0]);
      for (const index of [0, second]) {
        const card = cards(page).nth(index);
        if (touch) await card.tap();
        else await card.click();
      }
      await waitCount(page, 'matched', 2);
      assert(await solve(page));
      await page.getByRole('button', { name: 'Nochmal' }).waitFor();
      await checkLayout(page);
      // Kartenflip und Paar-Glanz laufen vor der Aufnahme in Echtzeit aus.
      await page.waitForTimeout(740);
      await page.screenshot({ path: `${out}/${view}-loesung.png` });
      const relevantErrors = errors.filter(e => !/VALIDATE_STATUS/.test(e));
      assert.deepEqual(relevantErrors, []);
      console.log(JSON.stringify({ view, ...layout, renderer, gpuEvents: events.map(e => e.kind), errors: relevantErrors }));
      await page.close();
    }
  } else {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const errors = watchErrors(page);
    await load(page, 'low');
    await open(page);
    const before = await deck(page);
    const pairs = Map.groupBy(before.keys(), index => before[index]);
    assert.equal(before.length, 16);
    assert.equal(pairs.size, 8);
    assert.equal(await page.locator('.mem-card svg').count(), 16);
    assert([...pairs.values()].every(group => group.length === 2));
    const tap = index => cards(page).nth(index).tap({ force: true });
    const moves = async () => Number(await page.locator('.mem-moves').textContent());
    const [[a, b], [c, d], [e]] = [...pairs.values()];
    await tap(a);
    await tap(a);
    assert.equal(await moves(), 0, 'Dieselbe Karte zählt nicht zweimal');
    await tap(b);
    await waitCount(page, 'matched', 2);
    assert.equal(await moves(), 1);
    await tap(c);
    await tap(e);
    assert.equal(await moves(), 2);
    await waitCount(page, 'up', 2);
    await tap(d);
    assert.equal(await cards(page).nth(d).getAttribute('data-state'), 'down', 'Dritte Karte während Fehlpaar ignorieren');
    await waitCount(page, 'down', 14);
    await page.waitForTimeout(260); // Rückflip läuft 250 ms nach dem Zustandswechsel aus.
    await page.waitForFunction(() => document.querySelector('.mem-time').textContent !== '0:00');
    assert(await solve(page));
    assert.equal(await solve(page), false, 'Doppellösung meldet keinen zweiten Sieg');
    await waitCount(page, 'matched', 16);
    await page.getByRole('button', { name: 'Nochmal' }).waitFor();
    assert.equal(await moves(), 9);
    assert.match(await page.locator('.mem-status').textContent(), /Geschafft: 9 Züge/);
    assert.equal(await page.locator('.mem-best').textContent(), '9 Züge');
    assert.deepEqual(await page.evaluate(() => {
      const p = JSON.parse(localStorage.getItem('nikolausabend.v1')).memory;
      return { plays: p.plays, moves: p.best.moves, timed: p.best.ms >= 1000 };
    }), { plays: 1, moves: 9, timed: true });

    const views = [];
    for (const [width, height] of [[360, 640], [1280, 720]]) {
      await page.setViewportSize({ width, height });
      views.push(await checkLayout(page));
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Nochmal' }).tap();
    const next = await deck(page);
    assert.notDeepEqual(next, before, 'Neue Runde mischt das Deck');
    assert.equal(await moves(), 0);
    assert.equal(await page.locator('.mem-time').textContent(), '0:00');
    await waitCount(page, 'down', 16);
    for (const pair of Map.groupBy(next.keys(), index => next[index]).values()) {
      for (const index of pair) await tap(index);
    }
    await waitCount(page, 'matched', 16);
    assert.equal(await moves(), 8);
    assert.equal(await page.locator('.mem-best').textContent(), '8 Züge');
    assert.deepEqual(await page.evaluate(() => ({
      done: window.__R2__.progress.done('memory'),
      plays: JSON.parse(localStorage.getItem('nikolausabend.v1')).memory.plays,
    })), { done: true, plays: 2 });
    await close(page);
    const starVisible = () => page.evaluate(() => window.__R2__.world.presents
      .find(present => present.id === 'memory').root.getObjectByName('stern').visible);
    assert(await starVisible(), 'Memory-Päckchen zeigt nach dem Sieg seinen Stern');
    await load(page, 'low');
    assert(await starVisible(), 'Stern bleibt nach Neuladen sichtbar');
    await tapPresent(page);
    assert.equal(await page.locator('.mem-best').textContent(), '8 Züge');
    await close(page);
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ ok: true, touch: '390×844', cards: 16, svgPairs: pairs.size,
      mismatchReturned: true, doubleTapIgnored: true, thirdCardBlocked: true, debugMoves: 9, realWinMoves: 8,
      replayShuffled: true, solvedReports: 2, bestPersisted: true, starPersisted: true, presentTapped: true,
      debugCleanedUp: true, views, errors }));
  }
} finally { await browser?.close(); srv.stop(); }
