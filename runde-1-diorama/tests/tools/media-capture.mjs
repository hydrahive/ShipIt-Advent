import { parseArgs } from 'node:util';
import { FEATURES } from '../../src/config/features.ts';
import { GLOBE_CENTER, GLOBE_RADIUS, DESK_SCALE } from '../../src/config/layout.ts';
import { deskShot } from './layout-camera.mjs';
// npm run build && node tests/tools/media-capture.mjs --dauer 25 --flags cabin:1,transition:1
// PROBE_PORT, SHIPIT_SCREENSHOTS, MEDIA_GPU=vulkan, MEDIA_WIDTH=1280, MEDIA_FPS=24.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { access, appendFile, mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { assertPortFree } from './port-guard.mjs';

const project = fileURLToPath(new URL('../../', import.meta.url));
const gitDir = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: project, encoding: 'utf8' }).trim();
const work = resolve(process.env.SHIPIT_SCREENSHOTS ?? join(dirname(gitDir), '_work', 'media'));
const media = resolve(process.env.MEDIA_OUT ?? join(project, 'media'));
const { values } = parseArgs({ options: {
  dauer: { type: 'string', default: '25' }, flags: { type: 'string', default: '' },
  'nur-screenshots': { type: 'boolean' }, stills: { type: 'boolean' }, trailer: { type: 'boolean' },
} });
const duration = Number(values.dauer);
const flags = values.flags.split(',').filter(Boolean).filter(entry => {
  const match = /^(\w+):([01])$/.exec(entry);
  assert.ok(match, `Ungültiges Flag: ${entry}`);
  return Object.hasOwn(FEATURES, match[1]);
}).join(',');
const port = Number(process.env.PROBE_PORT ?? 18286);
const url = `http://127.0.0.1:${port}`;
const fps = Number(process.env.MEDIA_FPS ?? 30);
const width = Number(process.env.MEDIA_WIDTH ?? 1920);
const height = width * 9 / 16;
const frameCount = Math.round(duration * fps);
const useGpu = process.env.MEDIA_GPU === 'vulkan';
const repair = false;
const trailer = !values['nur-screenshots'] && !values.stills;
const stills = !values.trailer;
assert.ok(duration >= 20 && duration <= 30, '--dauer muss zwischen 20 und 30 s liegen');
assert.ok([24, 30].includes(fps) && [1280, 1920].includes(width) && port >= 18200 && port !== 18104);
assert.ok(stills || trailer);
await assertPortFree(port);
await mkdir(work, { recursive: true }); await mkdir(media, { recursive: true });
const frames = trailer ? await mkdtemp(join(work, 'frames-')) : undefined;
const log = async text => { console.log(text); await appendFile(join(work, 'progress.log'), `${new Date().toISOString()} ${text}\n`); };
const errors = [];
let server, browser, page;
const stop = child => {
  if (!child?.pid || child.exitCode !== null || child.signalCode !== null) return;
  try { process.kill(-child.pid, 'SIGTERM'); } catch (e) { if (e.code !== 'ESRCH') throw e; }
};
function done(child) {
  return new Promise((ok, fail) => {
    child.once('error', fail);
    child.once('exit', (code, sig) => code === 0 ? ok() : fail(new Error(`${child.spawnfile}: ${code ?? sig}`)));
  });
}
const pose = (position, target, fov) => ({ position, target, fov });
const desk = deskShot([15, 44, 230], [6, -1, 0], 38);
const village = pose([11, 2.9, 15], [-3, 3.9, -9], 60);
const finale = pose([0, 3.5, 23], [0, 10, -14], 64);
const room = roomShot([-23.1, -98.12, 2.65], [-19.45, -98.45, -2.35], 62);
const dt = 1 / fps;

async function open(w, h) {
  await page?.close();
  page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(45000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', r => { if (r.status() >= 400) errors.push(`HTTP ${r.status()}: ${r.url()}`); });
  await page.addInitScript(() => {
    // Seed for the capture page only (snow, poses, firework scatter).
    let seed = 0x5ca1e;
    Math.random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  });
  await page.goto(`${url}/?debug&manualClock&ff=${encodeURIComponent(flags)}`, { waitUntil: 'networkidle' });
  assert.equal(await page.evaluate(() => window.__SHIPIT__.manualClock), true);
  const select = page.locator('#quality');
  await select.selectOption('high');
  await page.addStyleTag({ content: `.ship-ui > :not(#flash), #christmas-card { visibility: hidden !important }` });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    const { renderer } = window.__SHIPIT_TUNE__;
    window.capture = { shot: null, keys: (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code })) };
    const render = renderer.render.bind(renderer);
    renderer.render = (scene, camera) => {
      const shot = window.capture.shot;
      if (shot && scene === window.__SHIPIT_SCENE__) {
        camera.position.set(...shot.position); camera.lookAt(...shot.target);
        camera.fov = shot.fov; camera.updateProjectionMatrix();
      }
      render(scene, camera);
    };
  });
  await page.waitForFunction(() => !window.__SHIPIT__.flags.npcs || window.__SHIPIT_SCENE__.getObjectByName('model:santa'));
  await log(`Flags aktiv: ${JSON.stringify(await page.evaluate(() => window.__SHIPIT__.flags))}`);
}
async function advance(n, camera = null) {
  await page.evaluate(({ n, dt, camera }) => {
    window.capture.shot = camera;
    for (let i = 0; i < n; i++) window.__SHIPIT__.step(dt, i === n - 1);
  }, { n, dt, camera });
}
async function interact(id) {
  const actual = await page.evaluate(id => {
    const d = window.__SHIPIT__;
    const anchor = d.anchors()[id];
    if (!anchor || !d.teleport(anchor[0], anchor[2])) return `Anker fehlt: ${id}`;
    if (d.snapshot().nearest !== id) return `Nächste Interaktion: ${d.snapshot().nearest}`;
    return d.interactNearest();
  }, id);
  assert.equal(actual, true, id);
}
const waitState = state => page.waitForFunction(s => window.__SHIPIT__.state() === s, state);
const key = (code, down) => page.evaluate(([code, down]) => window.capture.keys(code, down), [code, down]);
async function still(file) {
  const png = await page.screenshot({ scale: 'css' });
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1920, 1080]);
  assert.ok(png.length > 100_000 && png.length < 4 * 1024 * 1024, `${file}: leer oder größer als 4 MiB`);
  await writeFile(join(media, file), png);
  await log(`${file}: ${png.length} Byte`);
}

async function captureStills() {
  await open(1920, 1080);
  await advance(5, desk);
  await still('screenshot-1-schreibtisch.png');
  await page.evaluate(() => { const d = window.__SHIPIT__; d.go('flyin'); d.skipFlyin(); d.teleport(6.7, 9.3); });
  await advance(5, village);
  await still('screenshot-2-dorf.png');
  assert.equal(await page.evaluate(() => window.__SHIPIT__.finale()), true);
  await advance(Math.round(fps * 1.4), finale);
  await page.evaluate(() => document.querySelector('#flash').getAnimations().forEach(a => a.cancel()));
  await still('screenshot-3-finale.png');
}

let n = 0;
async function clip(label, seconds, makePose, options = {}) {
  const count = seconds * fps;
  await log(`${label}: Frames ${n + 1}–${n + count}`);
  for (let i = 0; i < count; i += 12) {
    const poses = Array.from({ length: Math.min(12, count - i) }, (_, k) => makePose?.((i + k) / fps, (i + k) / count) ?? null);
    const batch = await page.evaluate(({ poses, dt, label, from, fps, options }) => {
      const { renderer } = window.__SHIPIT_TUNE__, capture = window.capture, d = window.__SHIPIT__;
      const result = [];
      for (let k = 0; k < poses.length; k++) {
        const time = (from + k) / fps;
        if (options.steer) {
          if (from + k === 0) capture.keys('Space', true);
          if (from + k === Math.round(2.2 * fps)) capture.keys('Space', false);
          d.look(time > 2.5 ? 2.1 : 0, 0);
        }
        capture.shot = poses[k];
        d.step(dt);
        const flash = document.querySelector('#flash');
        if (label === 'Einflug') {
          const animation = flash?.getAnimations()[0];
          if (animation && capture.flashStart === undefined) { animation.pause(); capture.flashStart = time; }
          if (animation) animation.currentTime = (time - capture.flashStart) * 1000;
          if (animation && time - capture.flashStart < .42) {
            const out = capture.flashCanvas ??= document.createElement('canvas');
            out.width = renderer.domElement.width; out.height = renderer.domElement.height;
            const c = out.getContext('2d'); c.drawImage(renderer.domElement, 0, 0);
            c.globalAlpha = Number(getComputedStyle(flash).opacity); c.fillStyle = '#e0f6ff'; c.fillRect(0, 0, out.width, out.height);
            result.push(out.toDataURL('image/jpeg', .92).split(',')[1]); continue;
          }
        }
        result.push(renderer.domElement.toDataURL('image/jpeg', .92).split(',')[1]);
      }
      return result;
    }, { poses, dt, label, from: i, fps, options });
    const base = n;
    await Promise.all(batch.map((frame, k) => writeFile(join(frames, `frame-${String(base + k + 1).padStart(6, '0')}.jpg`), Buffer.from(frame, 'base64'))));
    n += batch.length;
    if (n % (fps * 2) === 0 || i + batch.length === count) await log(`Fortschritt ${n}/${frameCount}`);
  }
}
async function captureTrailer() {
  await open(width, height);
  await clip('Schreibtisch', 8, (_, p) => deskShot([-25 + p * 38, 46 - p * 5, 245 - p * 16], [6, -1, 0], 37));
  await page.evaluate(() => document.querySelector('#shake').click());
  await clip('Schütteln', 6, (_, p) => deskShot([13 - p * 22, 41 - p * 4, 229 - p * 8], [2, -2, 0], 37));
  assert.ok(await page.evaluate(() => window.__SHIPIT__.events.some(e => e.name === 'shake')));
  await page.evaluate(() => window.__SHIPIT__.go('flyin'));
  await clip('Einflug', 4);
  await waitState('village');
  await page.evaluate(() => window.__SHIPIT__.teleport(4.5, 13));
  await key('KeyW', true);
  await clip('Dorfgang', 3);
  await key('KeyW', false);
  await page.evaluate(() => window.__SHIPIT__.teleport(6.7, 9.3));
  await clip('Dorfplatz', 5, (_, p) => pose([13 - p * 5, 3.0, 15 + p * 2], [-3, 4.1, -9], 59));
  const outside = await page.evaluate(() => window.__SHIPIT__.anchors()['door:livingroom']);
  await clip('Haustür', 2, (_, p) => pose([outside[0] - 4.6 + p * 2.5, 1.8, outside[2] + 4.1 - p * 2.1], [18, 1.5, -8], 55));
  await interact('door:livingroom'); await waitState('interior');
  await page.waitForTimeout(380); // realer HUD-Transitionstimer, ohne einen Simulationsschritt
  await interact('fireplace:livingroom');
  await page.evaluate(() => window.__SHIPIT__.teleport(-21.7, -.1));
  await clip('Wohnstube', 8, (_, p) => pose([room.position[0] + p * .75, room.position[1], room.position[2] - p * .6], room.target, room.fov));
  await interact('exit:livingroom'); await waitState('village');
  await page.waitForTimeout(380);
  await interact('sleigh'); await waitState('sleigh');
  await key('KeyW', true);
  await clip('Schlittenflug', 8, null, { steer: true });
  await key('KeyW', false);
  await clip('Schlitten über dem Dorf', 5, (_, p) => pose([-32 + p * 12, 26 + p * 4, 24 - p * 20], [0, 2, -3], 61));
  assert.equal(await page.evaluate(() => window.__SHIPIT__.go('village')), true);
  await page.evaluate(() => window.__SHIPIT__.teleport(3, 22));
  assert.equal(await page.evaluate(() => window.__SHIPIT__.finale()), true);
  await clip('Finale', 11, (_, p) => pose([p * 5, 3.5 + 2.2 * p, 23 + p], finale.target, finale.fov));
  assert.equal(n, frameCount);
}

async function softwareFinale() {
  // ANGLE/Vulkan clips the aurora on this host. Resample a separate software take
  // at 10 fps; each sample simulates the same 1/fps game ticks as the main take.
  await open(1280, 720);
  await page.evaluate(() => { const d = window.__SHIPIT__; d.go('flyin'); d.skipFlyin(); d.teleport(3, 22); d.finale(); });
  const stride = 3;
  const first = 49 * fps;
  await log(`Software-Finale ab Frame ${first + 1}`);
  for (let i = 0; i < 11 * fps; i += stride) {
    const p = i / (11 * fps), camera = pose([p * 5, 3.5 + 2.2 * p, 23 + p], finale.target, finale.fov);
    const jpg = await page.evaluate(({ camera, dt, stride }) => {
      window.capture.shot = camera;
      for (let j = 0; j < stride; j++) window.__SHIPIT__.step(dt, j === stride - 1);
      return window.__SHIPIT_TUNE__.renderer.domElement.toDataURL('image/jpeg', .94).split(',')[1];
    }, { camera, dt, stride });
    const native = Buffer.from(jpg, 'base64');
    assert.ok(native.length > 20000, 'Leeres Finale-Frame');
    if (i % (fps * 2) === 0) await log(`Software-Finale: ${i}/${11 * fps}`);
    const hd = execFileSync('/usr/bin/ffmpeg', ['-v', 'error', '-threads', '1', '-i', 'pipe:0', '-vf', 'scale=1920:1080',
      '-filter_threads', '1', '-frames:v', '1', '-threads', '1', '-f', 'image2pipe', '-c:v', 'mjpeg', '-q:v', '2', 'pipe:1'],
    { input: native, maxBuffer: 8 * 1024 * 1024 });
    for (let j = 0; j < stride; j++) {
      await writeFile(join(frames, `frame-${String(first + i + j + 1).padStart(6, '0')}.jpg`), hd);
    }
  }
}

async function encode() {
  const font = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf';
  let decorate = '';
  try {
    await access(font);
    const style = `fontfile=${font}:fontcolor=0xffeed5:borderw=2:bordercolor=0x291e34:shadowy=3:shadowcolor=black@0.7`;
    decorate = `,drawtext=${style}:text='Die Schneekugel':fontsize=69:x=(w-tw)/2:y=h*0.79:enable='between(t,0.5,5.5)'`
      + `,drawtext=${style}:text='KI-generiert mit HydraHive':fontsize=44:x=(w-tw)/2:y=h*0.76:enable='gte(t,55)'`
      + `,drawtext=${style}:text='github.com/hydrahive/ShipIt-Advent':fontsize=30:x=(w-tw)/2:y=h*0.82:enable='gte(t,55)'`;
  } catch { await log('Lokaler Font fehlt; Trailer ohne eingebrannten Text.'); }
  const tracks = ['desk', 'village', 'sleigh', 'finale'];
  const filter = `[0:v]scale=1920:1080:flags=bicubic,setsar=1,format=yuv420p${decorate}[v];`
    + '[1:a]atrim=duration=18.9,asetpts=PTS-STARTPTS[a1];[2:a]atrim=duration=19.9,asetpts=PTS-STARTPTS[a2];'
    + '[3:a]atrim=duration=13.9,asetpts=PTS-STARTPTS[a3];[4:a]atrim=duration=11.4,asetpts=PTS-STARTPTS[a4];'
    + '[a1][a2]acrossfade=d=0.9:c1=tri:c2=tri[x];[x][a3]acrossfade=d=0.9:c1=tri:c2=tri[y];'
    + '[y][a4]acrossfade=d=0.9:c1=tri:c2=tri,volume=0.78,afade=t=in:d=0.6,afade=t=out:st=58.3:d=1.7[a]';
  const args = ['-y', '-hide_banner', '-loglevel', 'warning', '-filter_complex_threads', '2', '-framerate', String(fps),
    '-start_number', '1', '-i', join(frames, 'frame-%06d.jpg'),
    ...tracks.flatMap(track => ['-i', join(project, 'public/audio/music', `${track}.mp3`)]),
    '-filter_complex', filter, '-map', '[v]', '-map', '[a]', '-t', '60', '-c:v', 'libx264', '-threads', '4',
    '-preset', 'fast', '-crf', '20', '-maxrate', '1750k', '-bufsize', '2300k', '-c:a', 'aac', '-b:a', '160k',
    '-movflags', '+faststart', join(media, 'trailer.mp4')];
  await done(spawn('/usr/bin/ffmpeg', args, { stdio: 'inherit' }));
}

try {
  server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--host', '127.0.0.1', '--strictPort', '--bypass-lock'], { cwd: project, detached: true });
  const serverDone = done(server); serverDone.catch(() => {});
  await writeFile(join(work, 'preview.pid'), `${server.pid}\n`);
  await Promise.race([serverDone, new Promise((ok, fail) => {
    const timer = setTimeout(() => fail(new Error('Preview nicht bereit')), 10000);
    server.stdout.on('data', data => { if (data.toString().includes(url)) { clearTimeout(timer); ok(); } });
    server.stderr.on('data', data => process.stderr.write(data));
    server.once('exit', () => clearTimeout(timer));
  })]);
  const gpu = useGpu;
  const launch = gpu => chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'),
    args: gpu ? ['--use-gl=angle', '--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface']
      : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  browser = await launch(gpu && !stills);
  if (stills) {
    // Vulkan readback is reliable for the frame sequence, but headless page PNGs use SwiftShader.
    await captureStills();
    if (gpu && trailer) { await browser.close(); page = undefined; browser = await launch(true); }
  }
  if (trailer && !repair) {
    if (gpu) { await open(width, height); await advance(12, desk); }
    await captureTrailer();
  }
  if ((gpu && trailer) || repair) {
    if (gpu) { await browser.close(); page = undefined; browser = await launch(false); }
    await softwareFinale();
  }
  assert.deepEqual(errors, [], 'Browser-/HTTP-Fehler');
  if (trailer) { await log('FFmpeg kodiert Trailer'); await encode(); }
  await log('Capture OK');
} finally {
  try { await browser?.close(); } finally {
    const stopped = server?.pid && server.exitCode === null && server.signalCode === null
      ? new Promise(ok => server.once('exit', ok)) : undefined;
    stop(server); await stopped;
  }
  await assertPortFree(port);
  await log(`Preview beendet; Port ${port} frei.`);
}
