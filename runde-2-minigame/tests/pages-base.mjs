// Beide dist/ vorher lokal bauen. Unter mit-sperre.sh starten; optional --gpu <Bildordner>.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './tools/browser.mjs';
import { watchGpuPage, waitForGpuPage } from './tools/gpu-page.mjs';

const repo = fileURLToPath(new URL('../..', import.meta.url));
const site = join(repo, '_work/pages-site');
const prefix = '/ShipIt-Advent/';
const roundPath = `${prefix}runde-2/`;
const port = Number(process.env.SHIPIT_PORT ?? 18274);
assert(Number.isInteger(port) && port >= 18200 && port <= 65535, 'SHIPIT_PORT muss zwischen 18200 und 65535 liegen');
const gpu = process.argv[2] === '--gpu';
const out = process.argv[3];
if (gpu) assert(out, 'Bildordner fehlt: --gpu <Bildordner>');

// Nur das erzeugte Test-Artefakt erneuern, damit nie Dateien alter Builds ausgeliefert werden.
await rm(site, { recursive: true, force: true });
execFileSync('bash', ['.github/pages-assemble.sh', site], { cwd: repo, stdio: 'inherit' });
const contentTypes = {
  '.html': 'text/html; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg',
};
// Chromium reicht automatische Favicon-Anfragen nicht immer an Playwright weiter.
const badResponses = new Set();
const server = createServer(async (req, res) => {
  res.on('finish', () => {
    if (res.statusCode >= 400) badResponses.add(`${res.statusCode} ${req.url}`);
  });
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (!path.startsWith(prefix)) { res.writeHead(404).end(); return; }
    const file = resolve(site, path.slice(prefix.length) + (path.endsWith('/') ? 'index.html' : ''));
    if (!file.startsWith(`${site}${sep}`)) { res.writeHead(404).end(); return; }
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': contentTypes[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch (error) {
    if (['ENOENT', 'ENOTDIR', 'EISDIR'].includes(error.code)) res.writeHead(404).end();
    else if (error instanceof URIError) res.writeHead(400).end();
    else res.writeHead(500).end();
  }
});
server.listen(port, '127.0.0.1');
await once(server, 'listening');

let browser;
try {
  const origin = `http://127.0.0.1:${port}`;
  const roundUrl = origin + roundPath;
  const pictureUrl = `${roundUrl}puzzle/dorf.webp`;
  browser = await launch({ gpu });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.setDefaultTimeout(30_000);
  const consoleErrors = [], pageErrors = [], failedRequests = [];
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('requestfailed', request => failedRequests.push(`${request.failure()?.errorText} ${request.url()}`));
  page.on('response', response => {
    if (response.status() >= 400) badResponses.add(`${response.status()} ${new URL(response.url()).pathname}`);
  });
  if (gpu) await watchGpuPage(page);
  await page.goto(origin + prefix);
  assert.equal(await page.getByRole('link', { name: /Runde 1/ }).getAttribute('href'), 'runde-1/');
  await page.getByRole('link', { name: /Runde 2.*Nikolausabend/ }).click();
  await page.waitForURL(roundUrl);
  await page.waitForFunction(() => window.__SHIPIT_TUNE__?.renderer.info.render.calls > 0);
  if (gpu) await waitForGpuPage(page);
  // Unter Playwright wird die Titelkarte standardmäßig übersprungen (navigator.webdriver).
  await page.waitForFunction(() => window.__R2__?.ctx.state.current === 'room');
  const { calls, rendererName } = await page.evaluate(() => {
    const { renderer } = window.__SHIPIT_TUNE__;
    const gl = renderer.getContext();
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    return { calls: renderer.info.render.calls, rendererName: debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) };
  });
  assert(calls > 0, 'Kein Frame gezeichnet');
  if (gpu) {
    assert(calls < 200, `Desktop-Draw-Calls: ${calls}`);
    assert(rendererName && !/SwiftShader|llvmpipe|lavapipe|software/i.test(rendererName), `Keine Hardware-GPU: ${rendererName}`);
  }
  const { x, y } = await page.evaluate(() => {
    const { world, ctx } = window.__R2__;
    const point = world.presents.find(present => present.id === 'puzzle').root.getWorldPosition(ctx.camera.position.clone());
    point.y += 0.10;
    point.project(ctx.camera);
    return { x: (point.x + 1) / 2 * innerWidth, y: (1 - point.y) / 2 * innerHeight };
  });
  const [picture] = await Promise.all([
    page.waitForResponse(response => response.url() === pictureUrl && response.request().resourceType() === 'image'),
    page.mouse.click(x, y),
  ]);
  await page.locator('.pz-board:not(.pz-loading) .pz-tile').first().waitFor();
  await page.waitForFunction(url => document.querySelector('.pz-tile') &&
    getComputedStyle(document.querySelector('.pz-tile')).backgroundImage === `url("${url}")`, pictureUrl);
  // Echte Kachel-Anfrage auswerten und prüfen, ob der Browser das Bild dekodiert.
  assert.equal(picture.status(), 200);
  const mime = picture.headers()['content-type'];
  assert.equal(mime, 'image/webp');
  const width = await page.evaluate(async src => {
    const image = new Image();
    image.src = src;
    await image.decode();
    return image.naturalWidth;
  }, pictureUrl);
  assert(width > 100, 'Puzzlebild fehlt oder ist ein Platzhalter');
  if (gpu) {
    await waitForGpuPage(page);
    await mkdir(out, { recursive: true });
    const image = join(out, 'pages-base-puzzle.png');
    await page.screenshot({ path: image });
    console.log(`GPU: ${rendererName} · ${image}`);
  }
  assert.deepEqual([...badResponses], [], 'HTTP-Status ≥ 400');
  assert.deepEqual(failedRequests, [], 'Fehlgeschlagene Anfragen');
  assert.deepEqual(pageErrors, [], 'Unbehandelte Seitenfehler');
  assert.deepEqual(consoleErrors, [], 'Konsolenfehler');
  console.log(`Pages: ${roundPath} · ${calls} Draw Calls`);
  console.log(`.pz-tile: ${new URL(pictureUrl).pathname} · HTTP ${picture.status()} ${mime} · dekodiert (${width} px)`);
  console.log(`${consoleErrors.length} Konsolenfehler, ${pageErrors.length} Seitenfehler, ${badResponses.size} HTTP-Fehler (≥ 400), ${failedRequests.length} fehlgeschlagene Anfragen.`);
} finally {
  try { await browser?.close(); } finally { await new Promise(resolve => server.close(resolve)); }
}
