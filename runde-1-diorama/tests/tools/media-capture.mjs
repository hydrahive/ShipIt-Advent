import { FEATURES } from '../../src/config/features.ts';
import { GLOBE_CENTER, GLOBE_RADIUS, DESK_SCALE, FOREST } from '../../src/config/layout.ts';
import { deskShot } from './layout-camera.mjs';
// npm run build && node tests/tools/media-capture.mjs --dauer 25 --flags cabin:1,transition:1
// PROBE_PORT, SHIPIT_SCREENSHOTS, MEDIA_GPU=vulkan, MEDIA_WIDTH=1280, MEDIA_FPS=24.
import assert from 'node:assert/strict';
import { parseArgs } from 'node:util';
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
const trailer = !values['nur-screenshots'] && !values.stills;
const stills = !values.trailer;
assert.ok(duration >= 20 && duration <= 30, '--dauer muss zwischen 20 und 30 s liegen');
assert.ok([24, 30].includes(fps) && [1280, 1920].includes(width) && port >= 18200 && port !== 18104);
assert.ok(stills || trailer, '--trailer nicht mit --nur-screenshots kombinieren');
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
const cabinPose = (position, target, fov) => {
  const world = ([x,y,z]) => [x * DESK_SCALE, GLOBE_CENTER.y + (y - .995) * DESK_SCALE, z * DESK_SCALE];
  return pose(world(position), world(target), fov);
};
let liveFlags;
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
      let shot = window.capture.shot;
      if (window.capture.chase && scene === window.__SHIPIT_SCENE__) {
        const { position: [x,y,z], yaw } = window.__SHIPIT__.snapshot();
        const sx = Math.sin(yaw), cz = Math.cos(yaw);
        shot = { position: [x + 8*sx + 10*cz, y + 5.2, z + 8*cz - 10*sx],
          target: [x - 3*sx, y + .95, z - 3*cz], fov: 63 };
      }
      if (shot && scene === window.__SHIPIT_SCENE__) {
        camera.position.set(...shot.position); camera.lookAt(...shot.target);
        camera.fov = shot.fov; camera.updateProjectionMatrix();
      }
      render(scene, camera);
    };
  });
  await page.waitForFunction(() => !window.__SHIPIT__.flags.npcs || window.__SHIPIT_SCENE__.getObjectByName('model:santa'));
  liveFlags = await page.evaluate(() => window.__SHIPIT__.flags);
  await log(`Flags aktiv: ${JSON.stringify(liveFlags)}`);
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
async function still(file) {
  const png = await page.screenshot({ scale: 'css' });
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1920, 1080]);
  assert.ok(png.length > 100_000 && png.length < 4 * 1024 * 1024, `${file}: leer oder größer als 4 MiB`);
  await writeFile(join(media, file), png);
  await log(`${file}: ${png.length} Byte`);
}

async function setFlight() {
  assert.equal(await page.evaluate(() => window.__SHIPIT__.go('flyin')), true);
}
const totalPose = p => liveFlags.cabin
  ? cabinPose([.10 - p * .16, 1.31, 1.68], [.07,1.02,-.35],55)
  : deskShot([-10 + p * 24, 48, 239], [0, -1, 0], 38);
const shakePose = p => liveFlags.cabin
  ? cabinPose([.11 - .05 * p,1.14,.66], [0,.995,0], 39)
  : deskShot([13 - p * 22, 41 - p * 4, 229 - p * 8], [2, -2, 0], 37);

async function captureStills() {
  await open(1920, 1080);
  await advance(5, totalPose(.5));
  await still('screenshot-1.png');
  await advance(2, shakePose(.8));
  await setFlight();
  await page.addStyleTag({ content: '#flash { visibility:hidden!important }' });
  const glass = await page.evaluate(({ center, radius, dt }) => {
    const d = window.__SHIPIT__;
    window.capture.shot = null;
    let distance = Infinity;
    for (let i = 0; i < Math.ceil(4.5 / dt); i++) {
      d.step(dt, false);
      const [x,y,z] = d.snapshot().camera;
      distance = Math.hypot(x - center.x, y - center.y, z - center.z);
      if (distance <= radius * 1.08) { d.step(dt); return { distance, state: d.state() }; }
    }
    return { distance, state: d.state() };
  }, { center: GLOBE_CENTER, radius: GLOBE_RADIUS, dt });
  assert.equal(glass.state, 'flyin');
  assert.ok(glass.distance >= GLOBE_RADIUS * .87, 'Standbild muss nahe an der Glasoberfläche liegen');
  await log(`Glas-Standbild: Kamera kurz vor bzw. am Glas (${glass.distance.toFixed(2)} m zum Zentrum)`);
  await still('screenshot-2.png');
  await page.evaluate(() => { const d = window.__SHIPIT__; d.skipFlyin(); d.teleport(6.7, 9.3); });
  await advance(5, village);
  await still('screenshot-3.png');
}

let n = 0;
async function clip(label, count, makePose, options = {}) {
  await log(`${label}: Frames ${n + 1}–${n + count}`);
  for (let i = 0; i < count; i += 12) {
    const poses = Array.from({ length: Math.min(12, count - i) }, (_, k) => makePose?.((i + k) / fps, (i + k) / count) ?? null);
    const batch = await page.evaluate(({ poses, dt, label, from, fps, options }) => {
      const { renderer } = window.__SHIPIT_TUNE__, capture = window.capture, d = window.__SHIPIT__;
      const result = [];
      for (let k = 0; k < poses.length; k++) {
        const time = (from + k) / fps;
        capture.chase = options.steer;
        capture.shot = poses[k];
        d.step(dt);
        if (renderer.getContext().isContextLost()) throw new Error(`WebGL-Kontextverlust in ${label}, Frame ${from + k + 1}`);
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
async function prepareSleigh() {
  await interact('sleigh');
  await page.evaluate(({ forest, dt }) => {
    const d = window.__SHIPIT__, capture = window.capture;
    if (d.state() !== 'sleigh') throw new Error('Schlitten nicht bestiegen');
    capture.keys('Space', true);
    // Erst Höhe gewinnen, dann auf den Waldring zuhalten. Der Vorspann
    // läuft ausschließlich in Spieltakten und erscheint nicht im Schnitt.
    for (let i = 0; i < Math.round(1.6 / dt); i++) {
      const { position: [x,,z], yaw } = d.snapshot();
      const desired = Math.atan2(x - forest.x, z - forest.z);
      d.look(Math.atan2(Math.sin(yaw - desired), Math.cos(yaw - desired)) / .0032, i === 0 ? -85 : 0);
      if (i === Math.round(.55 / dt)) capture.keys('KeyW', true);
      d.step(dt, false);
    }
  }, { forest: FOREST, dt });
}

const browserAction = (fn, arg) => page.evaluate(fn, arg);

// Referenzschnitt bei 25 s und transition:1. Die Flugzeit bleibt real;
// kürzere/längere Schnitte skalieren nur die übrigen sieben Einstellungen.
const shots = [
  // Pose bzw. Kamerapfad                               Dauer   Ereignis vor dem ersten Frame
  { name: 'Hütte – Totale', pose: totalPose,              sec: 3, event: async () => {} },
  { name: 'Kamin', pose: p => liveFlags.cabin
      ? cabinPose([.52 - p*.09,1.13,.97],[.83,.56,-.56],45)
      : deskShot([105 - 10*p,35,206],[65,-30,37],34),      sec: 3, event: () => browserAction(() => window.__SHIPIT_CABIN_WORLD__?.controls.setFire(true)) },
  { name: 'Fensterblick', pose: p => liveFlags.cabin
      ? cabinPose([-.44 - p*.08,1.39,-.19],[-.65,1.41,-1.13],58)
      : deskShot([-40 - p*12,74,179],[-60,82,-155],44),   sec: 2, event: async () => {} },
  { name: 'Kugel schütteln', pose: shakePose,             sec: 2, event: () => browserAction(() => document.querySelector('#shake').click()) },
  { name: 'Einflug', pose: null,                         sec: 4.5, flight: true, event: setFlight },
  { name: 'Dorfplatz', pose: p => pose([11-p*3,2.9,15+p*2],village.target,60), sec: 3.5,
    event: () => browserAction(() => {
      const d = window.__SHIPIT__;
      if (d.state() === 'flyin') d.skipFlyin(); // Rundungsrest am Schnitt
      if (!d.teleport(6.7, 9.3)) throw new Error('Dorfplatz nicht erreicht');
    }) },
  { name: 'Schlittenflug', pose: null,                    sec: 3, steer: true, event: prepareSleigh },
  { name: 'Finale', pose: p => pose([p*5,3.5+2.2*p,23+p],finale.target,64), sec: 4,
    event: () => browserAction(() => {
      const d = window.__SHIPIT__;
      for (const code of ['Space','KeyW']) window.capture.keys(code, false);
      if (!d.go('village') || !d.teleport(3,22)) throw new Error('Finale nicht erreicht');
      if (d.flags.finale && !d.finale()) throw new Error('Finale konnte nicht starten');
    }) },
];
let timeline;
async function captureTrailer() {
  await open(width, height);
  if (useGpu) {
    // ANGLE/Vulkan can lose the context while allocating the initial HDR,
    // shadow and transmission buffers. Do not start the timeline until a
    // real color frame has survived the warm-up and any restoration.
    const deadline = Date.now() + 30_000;
    let ready = false, lost = 0;
    while (!ready && Date.now() < deadline) {
      const state = await page.evaluate(({ shot, dt }) => {
        const { renderer } = window.__SHIPIT_TUNE__, gl = renderer.getContext();
        if (gl.isContextLost()) return 'lost';
        window.capture.shot = shot;
        window.__SHIPIT__.step(dt);
        if (gl.isContextLost()) return 'lost';
        const rgb = new Uint8Array(4);
        gl.readPixels(gl.drawingBufferWidth >> 1, gl.drawingBufferHeight >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, rgb);
        return rgb[0] + rgb[1] + rgb[2] > 0 ? 'ready' : 'empty';
      }, { shot: totalPose(0), dt });
      ready = state === 'ready';
      lost += Number(state === 'lost');
      if (!ready) await new Promise(resolve => setTimeout(resolve, 150));
    }
    assert.ok(ready, 'Vulkan lieferte nach dem Warm-up kein gültiges Farbbild');
    await log(`Vulkan-Farbpuffer bereit; Kontextverlust bei ${lost} Warm-up-Proben`);
  }
  const flight = liveFlags.transition ? 4.5 : 3.5;
  const scale = (frameCount / fps - flight) / shots.filter(s => !s.flight).reduce((sum, s) => sum + s.sec, 0);
  let end = 0, start = 0;
  timeline = shots.map(shot => {
    end += shot.flight ? flight * fps : shot.sec * scale * fps;
    const row = { ...shot, start, count: Math.round(end) - start };
    start = Math.round(end);
    return row;
  });
  for (const { name, pose, count, steer, event } of timeline) {
    await event();
    await clip(name, count, pose, { steer });
  }
  assert.equal(n, frameCount);
}

async function encode() {
  const length = frameCount / fps;
  const sections = [0, 5, 6, 7].map((id, i) => ({
    start: timeline[id].start / fps, track: ['desk', 'village', 'sleigh', 'finale'][i],
  }));
  const tail = sections.at(-1).start;
  const crossfade = .65;
  const trims = sections.map(({ start }, i) => {
    const end = sections[i + 1]?.start ?? length;
    return `[${i + 1}:a]atrim=duration=${end - start + (i < sections.length - 1 ? crossfade : 0)},asetpts=PTS-STARTPTS[a${i}]`;
  });
  const font = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf';
  let decorate = '';
  try {
    await access(font);
    const style = `fontfile=${font}:fontcolor=0xffeed5:borderw=2:bordercolor=0x291e34:shadowy=3:shadowcolor=black@0.7`;
    decorate = `,drawtext=${style}:text='Die Schneekugel':fontsize=69:x=(w-tw)/2:y=h*0.79:enable='between(t,0.5,${timeline[1].start / fps - .2})'`
      + `,drawtext=${style}:text='KI-generiert mit HydraHive':fontsize=36:x=(w-tw)/2:y=h*0.87:enable='gte(t,${tail + .5})'`;
  } catch { await log('Lokaler Font fehlt; das Wettbewerbssiegel bleibt sichtbar.'); }
  const filter = [`[0:v]scale=1920:1080:flags=bicubic,setsar=1,format=yuv420p${decorate}[base]`,
    '[5:v]scale=440:-1[logo]', `[base][logo]overlay=x=(W-w)/2:y=H*0.79:enable='gte(t,${tail + .5})'[v]`,
    ...trims, `[a0][a1]acrossfade=d=${crossfade}:c1=tri:c2=tri[x]`,
    `[x][a2]acrossfade=d=${crossfade}:c1=tri:c2=tri[y]`,
    `[y][a3]acrossfade=d=${crossfade}:c1=tri:c2=tri,volume=0.78,apad,atrim=duration=${length},afade=t=in:d=0.6,afade=t=out:st=${length - 1.2}:d=1.2[a]`,
  ].join(';');
  const args = ['-y', '-hide_banner', '-loglevel', 'warning', '-filter_complex_threads', '2', '-framerate', String(fps),
    '-start_number', '1', '-i', join(frames, 'frame-%06d.jpg'),
    ...sections.flatMap(({ track }) => ['-i', join(project, 'public/audio/music', `${track}.mp3`)]),
    '-i', join(project, 'public/brand/shipit-adventure.png'),
    '-filter_complex', filter, '-map', '[v]', '-map', '[a]', '-t', String(length), '-c:v', 'libx264', '-threads', '4',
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
  if (trailer) await captureTrailer();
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
