// npm run build; dann unter absoluter Browser-Sperre: node tests/t6-matrix.mjs [bildordner]
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { launch, preview } from './tools/browser.mjs';
import { watchGpuPage, waitForGpuPage } from './tools/gpu-page.mjs';

const started = performance.now();
const out = process.argv[2] ? resolve(process.argv[2]) : mkdtempSync(join(tmpdir(), 'r2-t6-matrix-'));
mkdirSync(out, { recursive: true });
const devices = [
  ['desktop', 1280, 720, false, 1],
  ['handy', 390, 844, true, 3],
  ['handy-quer', 844, 390, true, 3],
  ['tablet', 768, 1024, true, 2],
  ['tablet-quer', 1024, 768, true, 2],
];
const visible = (locator, timeout = 5000) => locator.waitFor({ state: 'visible', timeout });
const state = (page, value, timeout = 5000) =>
  page.waitForFunction(value => window.__R2__.ctx.state.current === value, value, { timeout });
// Kein Vergleich mit dem fliegenden Schlitten (R-Kaltstart).
const sleighVisible = (page, visible, timeout) => page.waitForFunction(visible =>
  Boolean(window.__R2__.ctx.scene.getObjectByName('nikolaus-schlitten')?.visible) === visible, visible, { timeout });

function kachel(a, b, limit) {
  const r = spawnSync('python3', ['tests/tools/kachel.py', a, b, '--max', String(limit)], { encoding: 'utf8', timeout: 5000 });
  const line = r.stdout?.split('\n')[0];
  const match = /Kachel-Maximum ([\d.]+)/.exec(line ?? '');
  if (!match || r.error || ![0, 1].includes(r.status)) throw Error(`Kachelvergleich: ${r.error ?? (line || r.stderr)}`);
  return { max: Number(match[1]), ok: r.status === 0, text: line };
}

const roomGeometry = page => page.evaluate(() => {
  const { ctx: { camera, canvas }, world } = window.__R2__;
  const area = canvas.getBoundingClientRect();
  const bound = rect => ({ left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom });
  const inside = r => r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight &&
    r.right > r.left && r.bottom > r.top;
  const intersects = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  const project = p => {
    p.project(camera);
    return { x: area.left + (p.x + 1) * area.width / 2, y: area.top + (1 - p.y) * area.height / 2 };
  };
  camera.updateMatrixWorld();
  const presents = world.presents.map(({ id, root }) => {
    root.updateWorldMatrix(true, true);
    const points = [];
    root.traverseVisible(obj => {
      if (!obj.isMesh || obj.name === 'auswahllicht') return;
      if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox();
      const { min, max } = obj.geometry.boundingBox;
      const point = camera.position.clone();
      for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) {
        points.push(project(point.set(x, y, z).applyMatrix4(obj.matrixWorld)));
      }
    });
    if (!points.length) throw Error(`Keine sichtbare Geometrie: ${id}`);
    return { id, left: Math.min(...points.map(p => p.x)), right: Math.max(...points.map(p => p.x)),
      top: Math.min(...points.map(p => p.y)), bottom: Math.max(...points.map(p => p.y)) };
  });
  const buttons = ['#r2-quality-toggle', '#r2-sound-toggle'].map(selector => {
    const button = document.querySelector(selector);
    const rect = button && bound(button.getBoundingClientRect());
    const inViewport = Boolean(rect && getComputedStyle(button).visibility === 'visible' && inside(rect));
    return { selector, rect, inViewport, covers: rect ? presents.filter(p => intersects(rect, p)).map(p => p.id) : [] };
  });
  const puzzle = world.presents.find(p => p.id === 'puzzle');
  const target = puzzle.root.getWorldPosition(camera.position.clone());
  target.y += 0.1; // Bewährtes Ziel im Korpus (tests/e2e.mjs), nicht das Schleifen-Loch.
  return { buttons, buttonsOverlap: buttons.every(b => b.rect) && intersects(buttons[0].rect, buttons[1].rect),
    presents, puzzlePoint: project(target) };
});

const panelGeometry = page => page.locator('.r2-panel').evaluate(panel => {
  const { left, top, right, bottom } = panel.getBoundingClientRect();
  const scrollHeight = document.scrollingElement.scrollHeight;
  return { left, top, right, bottom, scrollHeight, innerHeight, innerWidth,
    fits: left >= 0 && top >= 0 && right <= innerWidth && bottom <= innerHeight && scrollHeight <= innerHeight };
});

const sampleRoom = page => page.evaluate(() => new Promise(resolve => {
  const { renderer } = window.__R2__.ctx;
  const start = performance.now();
  let frames = 0, calls = 0;
  function frame() {
    frames++;
    calls = Math.max(calls, renderer.info.render.calls);
    const ms = performance.now() - start;
    if (ms < 2000) requestAnimationFrame(frame);
    else resolve({ frames, ms, fps: frames * 1000 / ms, calls });
  }
  requestAnimationFrame(frame);
}));

async function checkDevice(browser, url, row, touch) {
  const { name, width, height, dpr } = row;
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: dpr, hasTouch: touch, isMobile: touch });
  page.setDefaultTimeout(5000);
  let ready = false;
  const errors = row.errors = [], startupErrors = row.startupErrors = [];
  const recordError = text => (ready ? errors : startupErrors).push(text);
  page.on('console', m => { if (m.type() === 'error') recordError(m.text()); });
  page.on('pageerror', e => recordError(e.message));
  const activate = locator => touch ? locator.tap() : locator.click();
  const forImage = suffix => join(out, `${name}-${suffix}.png`);
  const shot = suffix => page.screenshot({ path: forImage(suffix), scale: 'css' });
  const check = (predicate, message) => { if (!predicate) row.failures.push(message); };
  const neutralPointer = async () => { if (!touch) await page.mouse.move(width / 2, 1); };
  try {
    await watchGpuPage(page);
    await page.goto(`${url}?titel=1`, { timeout: 10000 });
    row.gpuEvents = await waitForGpuPage(page, { timeoutMs: 12000 });
    ready = true;
    Object.assign(row, await page.evaluate(() => {
      const { renderer, quality } = window.__R2__.ctx;
      const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
      return { gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL), auto: quality.level,
        coarse: matchMedia('(pointer: coarse)').matches };
    }));
    if (!row.gpu || /SwiftShader|llvmpipe|lavapipe|software/i.test(row.gpu)) throw Error(`Keine Hardware-GPU: ${row.gpu}`);
    check(row.auto === row.expectedAuto, `Auto ${row.auto} statt ${row.expectedAuto}`);

    const title = page.locator('.r2-title[open]');
    await visible(title);
    await shot('titel');
    await title.evaluate(element => {
      let clickAt;
      element.addEventListener('click', event => { if (event.isTrusted) clickAt = performance.now(); }, { once: true });
      const observer = new MutationObserver(() => {
        if (element.open && element.isConnected) return;
        window.__t6TitleMs = performance.now() - clickAt;
        observer.disconnect();
      });
      observer.observe(element, { attributeFilter: ['open'] });
      observer.observe(element.parentElement, { childList: true });
    });
    await activate(title.getByRole('button', { name: /Tippen zum Starten/ }));
    await title.waitFor({ state: 'hidden', timeout: 2000 });
    row.titleMs = await page.evaluate(() => window.__t6TitleMs);
    check(Number.isFinite(row.titleMs) && row.titleMs <= 1000, 'Titel nicht innerhalb von 1 s ausgeblendet');

    await neutralPointer();
    // Bei normalem Start den ersten Flug tatsächlich abwarten, statt das Anfangsbild vor seinem Start zu messen.
    await sleighVisible(page, true, 10000);
    await sleighVisible(page, false, 10000);
    row.hud = await roomGeometry(page);
    check(row.hud.buttons.every(b => b.inViewport), 'HUD-Knopf fehlt oder liegt außerhalb des Viewports');
    check(!row.hud.buttonsOverlap, 'HUD-Knöpfe überlappen sich');
    for (const b of row.hud.buttons) check(!b.covers.length, `${b.selector} über Päckchen ${b.covers.join(', ')}`);
    await shot('start');
    await page.waitForTimeout(700);
    await sleighVisible(page, false, 8500);
    await shot('start-b');
    Object.assign(row, await sampleRoom(page));
    check(row.fps >= 30, `FPS ${row.fps.toFixed(1)} < 30`);
    check(row.calls > 0 && row.calls < 200, `Draw Calls ${row.calls} nicht in 1–199`);

    await page.evaluate(() => {
      window.__t6Opens = [];
      window.__R2__.ctx.events.on('present:open', ({ id }) => window.__t6Opens.push(id));
    });
    const { x, y } = row.hud.puzzlePoint;
    if (x >= 0 && x < width && y >= 0 && y < height) {
      if (touch) await page.touchscreen.tap(x, y);
      else await page.mouse.click(x, y);
    }
    row.opens = await page.evaluate(() => window.__t6Opens);
    if (row.opens.length === 1 && row.opens[0] === 'puzzle') row.openedBy = touch ? 'Tap' : 'Klick';
    else {
      row.openedBy = 'Fallback';
      check(false, `Puzzle nicht per ${touch ? 'Tap' : 'Klick'} geöffnet (Ereignisse: ${row.opens.join(', ') || 'keine'})`);
      if (row.opens.length) {
        await state(page, 'game');
        await activate(page.locator('.r2-panel-close'));
        await state(page, 'room');
      }
      // Nur zur weiteren Diagnose; zählt nicht als bestandene Eingabe.
      await page.evaluate(() => { void window.__R2__.open('puzzle'); });
    }
    await state(page, 'game');
    await visible(page.locator('.pz-board:not(.pz-loading)'));
    row.panel = await panelGeometry(page);
    check(row.panel.fits, 'Panel ragt aus Viewport oder Seite scrollt');
    await shot('offen');
    await activate(page.locator('.r2-panel-close'));
    await state(page, 'room');
    await neutralPointer();
    await page.waitForTimeout(2000);
    await sleighVisible(page, false, 8500);
    await shot('rueckkehr');

    row.noise = kachel(forImage('start'), forImage('start-b'), 255);
    row.limit = Math.max(20, row.noise.max + 5);
    row.returnDiff = kachel(forImage('start'), forImage('rueckkehr'), row.limit);
    check(row.returnDiff.ok, `Rückkehr-Kachel ${row.returnDiff.max} > ${row.limit}`);
  } finally {
    await page.close();
    check(errors.length === 0, `${errors.length} Fehler nach GPU-Bereitschaft`);
  }
}

const rows = [];
let srv, browser, fatal;
const guard = setTimeout(() => {
  fatal = 'Zeitbudget 230 s überschritten';
  void browser?.close().catch(() => {});
  srv?.stop();
}, 230000);
try {
  const port = Number(process.env.SHIPIT_PORT ?? 18266);
  if (!Number.isInteger(port) || port < 18200 || port > 65535) throw Error(`Ungültiger Testport: ${port}`);
  srv = await preview(port);
  browser = await launch({ gpu: true });
  for (const [name, width, height, touch, dpr] of devices) {
    const row = { name, width, height, dpr, expectedAuto: touch ? 'low' : 'high', failures: [] };
    if (fatal) row.failures.push(fatal);
    else {
      try { await checkDevice(browser, srv.url, row, touch); }
      catch (error) { row.failures.push(error.message.split('\n')[0]); }
    }
    rows.push(row);
    console.log(JSON.stringify(row));
  }
} catch (error) { fatal = error.message; }
finally {
  try { await browser?.close(); }
  finally { srv?.stop(); clearTimeout(guard); }
}

const dec = n => Number.isFinite(n) ? n.toFixed(1) : '–';
const mark = ok => ok == null ? '–' : ok ? 'ja' : 'nein';
const elapsed = (performance.now() - started) / 1000;
const failed = Boolean(fatal || elapsed > 240 || rows.length !== devices.length || rows.some(row => row.failures.length));
const table = [
  '| Format | Viewport / DPR | Auto | Titel (ms) | HUD frei | Öffnen | Panel ohne Scrollen | Rückkehr-Kachel / Grenze | FPS | Draw Calls (max.) | Fehler nach GPU-Ready | Ergebnis |',
  '|---|---|---|---:|---|---|---|---:|---:|---:|---:|---|',
  ...rows.map(r => `| ${r.name} | ${r.width}×${r.height} / ${r.dpr} | ${r.auto ?? '–'} | ${dec(r.titleMs)} | ${mark(r.hud && !r.hud.buttonsOverlap && r.hud.buttons.every(b => b.inViewport && !b.covers.length))} | ${r.openedBy ?? '–'} | ${mark(r.panel?.fits)} | ${dec(r.returnDiff?.max)} / ${dec(r.limit)} | ${dec(r.fps)} | ${r.calls ?? '–'} | ${r.errors?.length ?? '–'} | ${r.failures.length ? 'FAIL' : 'OK'} |`),
];
const notes = rows.filter(r => r.failures.length).map(r => `- ${r.name}: ${r.failures.join('; ')}`);
const report = ['# T6 – Chromium auf Hardware-GPU', '', ...table, '',
  ...notes, ...(fatal ? [`- Laufabbruch: ${fatal}`] : []), `- Laufzeit: ${dec(elapsed)} s; Exit-Code: ${Number(failed)}`, '',
  'Firefox und Safari/WebKit: nicht installiert (siehe Briefing 026); nicht gemessen.', ''].join('\n');
writeFileSync(join(out, 'matrix.md'), report);
console.log(`\n${report}`);
process.exitCode = Number(failed);
