// R1-Medienwerkzeug bdcfbaa, angepasst an R2 und ANGLE/Vulkan in Echtzeit.
import assert from 'node:assert/strict';
import { copyFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { launch, preview } from './browser.mjs';
import { watchGpuPage, waitForGpuPage } from './gpu-page.mjs';

const output = resolve(process.env.MEDIA_OUT ?? 'media');
const desktop = { width: 1920, height: 1080 };
const phone = { width: 390, height: 844 };
const shots = ['titel', 'stube', 'puzzle', 'memory', 'simon', 'catch', 'stiefel', 'finale'];
const games = ['puzzle', 'memory', 'simon', 'catch', 'boots'];
const wait = ms => new Promise(ok => setTimeout(ok, ms));
const state = (page, value) => page.waitForFunction(value => window.__R2__?.ctx.state.current === value, value);
const title = page => page.locator('.r2-title');
const finale = page => page.locator('.r2-finale:not([hidden])');
const start = async page => { await title(page).locator('button').press('Enter'); await title(page).waitFor({ state: 'detached' }); await state(page, 'room'); };
const open = async (page, id) => {
  assert(await page.evaluate(id => {
    if (window.__R2__.ctx.state.current !== 'room') return false;
    window.__R2__.open(id);
    return true;
  }, id));
  await state(page, 'game');
};
const close = async page => { await page.getByRole('button', { name: 'Schließen', exact: true }).click(); await state(page, 'room'); };
const puzzleMove = async page => {
  await page.locator('.pz-board:not(.pz-loading)').waitFor();
  await page.locator('.pz-tile[aria-disabled=false]').first().click();
  assert.equal(await page.locator('.pz-moves').textContent(), '1');
};
const memoryMove = async page => {
  await page.locator('.mem-card').first().click();
  await page.locator('.mem-card[data-state="up"]').first().waitFor();
};
const solve = async page => assert(await page.evaluate(() => window.__R2_DEBUG__.solve()));
const sleighVisible = page => page.evaluate(() => window.__R2__.ctx.scene.getObjectByName('nikolaus-schlitten').visible);
const summon = page => page.evaluate(() => window.__R2_LIFE__.sleighNow());

async function ready(page, url, mobile) {
  await watchGpuPage(page);
  await page.addInitScript(() => {
    // Reproduzierbare Spielbretter und Effekte, kein Eingriff in die Zeitachse.
    let seed = 0x4e696b6f;
    Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  });
  const errors = [];
  let stable = false;
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  page.on('console', m => {
    // NVIDIA-Kaltstart: Shader-Validierung vor Wiederherstellung ist bekannt.
    if (m.type() === 'error' && (stable || !m.text().includes('VALIDATE_STATUS'))) errors.push(m.text());
  });
  await page.goto(`${url}?q=${mobile ? 'low' : 'high'}&titel=1`);
  const events = await waitForGpuPage(page);
  const gpu = await page.evaluate(() => {
    const { renderer } = window.__SHIPIT_TUNE__;
    const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
    return ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
  });
  assert.match(gpu, /NVIDIA.*Vulkan/i);
  await title(page).waitFor();
  const lost = events.filter(e => e.kind === 'lost').length;
  stable = true;
  console.log(`${mobile ? 'Handy' : 'Desktop'}: ${gpu}; GPU-Start: ${JSON.stringify(events)}`);
  return async () => {
    assert.deepEqual(errors, [], 'Browser-/HTTP-Fehler');
    assert.equal(await page.evaluate(() => window.__gpuPage.events.filter(e => e.kind === 'lost').length), lost, 'WebGL-Kontext nach Aufnahmebeginn verloren');
  };
}

async function playShot(page, id) {
  if (id === 'puzzle') await puzzleMove(page);
  if (id === 'memory') await memoryMove(page);
  if (id === 'simon') {
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    await page.locator('.km[data-phase="repeat"]').waitFor();
    const note = await page.evaluate(() => window.__R2_DEBUG__.sequence()[0]);
    await page.locator(`.km-pad[data-candle="${note}"]`).click();
    await page.locator('.km[data-phase="repeat"]').waitFor();
  }
  if (id === 'catch') await page.waitForFunction(() => window.__R2_DEBUG__?.state().items.some(item => item.y > 136));
  if (id === 'boots') {
    await page.waitForFunction(() => {
      if (!window.__R2_DEBUG__?.state().inRange) return false;
      document.querySelector('.stiefel-drop').click();
      return true;
    });
    await page.waitForFunction(() => window.__R2_DEBUG__?.state().used === 1);
    assert.equal(await page.evaluate(() => window.__R2_DEBUG__.state().score), 1);
  }
}

async function stills(browser, url, mobile) {
  const ctx = await browser.newContext(mobile ? { viewport: phone, deviceScaleFactor: 3, isMobile: true, hasTouch: true } : { viewport: desktop });
  try {
    const page = await ctx.newPage();
    const validate = await ready(page, url, mobile);
    const shot = async i => {
      await validate();
      const name = `${mobile ? 'h' : '0'}${i + 1}-${shots[i]}.png`;
      await page.screenshot({ path: join(output, name), scale: 'device' });
      console.log(name);
    };
    await shot(0);
    await start(page);
    if (!await sleighVisible(page)) await summon(page);
    await page.waitForFunction(() => !window.__R2__.ctx.scene.getObjectByName('nikolaus-schlitten').visible);
    const calls = await page.evaluate(() => window.__R2__.ctx.renderer.info.render.calls);
    if (!mobile) assert(calls > 0 && calls < 200, `Desktop Draw Calls: ${calls}`);
    console.log(`Stube: ${calls} Draw Calls`);
    await shot(1);
    for (const [i, id] of games.entries()) {
      await open(page, id);
      await playShot(page, id);
      await shot(i + 2);
      await solve(page);
      await close(page);
    }
    await finale(page).waitFor();
    await shot(7);
    await validate();
  } finally { await ctx.close(); }
}

const trailerSeconds = 40;
const cues = { memory: 16, simon: 21.5, puzzle: 28, finale: 34 };
async function recordTrailer(browser, url, work) {
  const ctx = await browser.newContext({ viewport: desktop, recordVideo: { dir: work, size: desktop } });
  let video;
  try {
    const page = await ctx.newPage();
    video = page.video();
    const validate = await ready(page, url, false);
    // Zwei der nicht gezeigten Päckchen gelten im Trailer als bereits gespielt.
    await page.evaluate(() => {
      const { progress, world, ctx } = window.__R2__;
      for (const id of ['catch', 'boots']) {
        progress.record(id, { score: 6 });
        world.presents.find(p => p.id === id).setStar(true);
      }
      window.__mediaTaps = [];
      ctx.events.on('room:tap', p => window.__mediaTaps.push(p.id));
    });
    const clock = performance.now() - 1500; // Die sichtbare Titelkarte steht schon vor t=0.
    async function at(sec) {
      const ms = clock + sec * 1000 - performance.now();
      assert(ms > -1000, `Trailer-Aufnahme ist bei ${sec}s ${Math.round(-ms)}ms zu spät`);
      if (ms > 0) await wait(ms);
    }
    await at(4); await start(page);
    await at(5); if (!await sleighVisible(page)) await summon(page);
    await at(9); assert(await sleighVisible(page), 'Schlitten im Fenster');
    await at(12); await roomTap(page, 'ornament');
    await at(14); await roomTap(page, 'cat');
    await at(cues.memory); await open(page, 'memory'); await memoryMove(page);
    await at(20); await solve(page); await close(page);
    await at(cues.simon); await open(page, 'simon'); await playShot(page, 'simon');
    await at(26); await solve(page); await close(page);
    await at(cues.puzzle); await open(page, 'puzzle'); await puzzleMove(page);
    await at(31); await solve(page); await page.locator('.pz-cheer:not([hidden])').waitFor();
    await at(cues.finale); await close(page); await finale(page).waitFor();
    await at(trailerSeconds); await validate();
  } finally { await ctx.close(); }
  return video.path();
}

async function roomTap(page, kind) {
  const point = await page.evaluate(kind => {
    const { camera, scene } = window.__R2__.ctx;
    function project(object, dy = 0) {
      const v = object.getWorldPosition(camera.position.clone());
      v.y += dy;
      v.project(camera);
      return { x: (v.x + 1) * innerWidth / 2, y: (1 - v.y) * innerHeight / 2 };
    }
    if (kind === 'cat') return project(scene.getObjectByName('teppichkatze'), .115);
    const candles = window.__R2__.world.candles.map((_, i) => project(scene.getObjectByName(`tree-candle-hit-${i + 1}`)));
    const balls = Array.from({ length: scene.getObjectByName('tree-ornament-balls').count }, (_, i) => project(scene.getObjectByName(`tree-ornament-hit-${i + 1}`)));
    return balls.map((p, i) => ({ p, gap: Math.min(...candles.concat(balls.filter((_, n) => n !== i)).map(q => Math.hypot(p.x - q.x, p.y - q.y))) }))
      .filter(({ p }) => p.y > 175 && p.y < 469 && p.x > 40 && p.x < 670)
      .sort((a, b) => b.gap - a.gap)[0]?.p;
  }, kind);
  assert(point, `Trefferpunkt für ${kind}`);
  await page.mouse.click(point.x, point.y);
  await page.waitForFunction(kind => window.__mediaTaps.some(id => id.split(':')[0] === kind), kind, { timeout: 500 });
  console.log(`Rauminteraktion: ${kind}`);
}

function musicWav(target) {
  // 1,2 s linear, jeweils um den Bildwechsel zentriert. Jede Quelle startet bei MP3-Sekunde 0.
  const fade = 1.2;
  const tracks = [
    ['stube', 0, 1], ['memory', cues.memory, 1], ['simon', cues.simon, .35],
    ['puzzle', cues.puzzle, 1], ['finale', cues.finale, 1],
  ];
  const inputs = tracks.flatMap(([name]) => ['-i', resolve(`public/audio/music/${name}.mp3`)]);
  const graph = tracks.map(([, cue, gain], i) => {
    const start = i === 0 ? 0 : cue - fade / 2;
    const end = i + 1 === tracks.length ? trailerSeconds : tracks[i + 1][1] + fade / 2;
    return `[${i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,` +
      `atrim=duration=${(end - start).toFixed(3)},asetpts=PTS-STARTPTS,volume=${gain}[a${i}]`;
  });
  for (let i = 1; i < tracks.length; i++) {
    const prev = i === 1 ? 'a0' : `mix${i - 1}`;
    graph.push(`[${prev}][a${i}]acrossfade=d=${fade}:c1=tri:c2=tri[mix${i}]`);
  }
  execFileSync('/usr/bin/ffmpeg', ['-nostdin', '-v', 'error', ...inputs,
    '-filter_complex', graph.join(';'), '-map', `[mix${tracks.length - 1}]`, '-c:a', 'pcm_f32le', target],
  { stdio: 'inherit' });
}

function trailerAudioFilter(music) {
  const fades = `afade=t=in:d=1,afade=t=out:st=${trailerSeconds - 1}:d=1`;
  const target = 'loudnorm=I=-16:TP=-1.5';
  // Zweipassig und linear: dynamisches Loudnorm würde den leisen Simon-Abschnitt wieder anheben.
  const { stderr, status, error } = spawnSync('/usr/bin/ffmpeg', ['-nostdin', '-hide_banner', '-nostats',
    '-i', music, '-af', `${fades},${target}:LRA=11:print_format=json`, '-f', 'null', '-'], { encoding: 'utf8' });
  if (error) throw error;
  assert.equal(status, 0, stderr);
  const measured = JSON.parse(stderr.match(/\{[^{}]+\}/)?.[0] ?? '{}');
  const [i, lra, tp, thresh, offset] = ['input_i', 'input_lra', 'input_tp', 'input_thresh', 'target_offset']
    .map(key => Number(measured[key]));
  assert([i, lra, tp, thresh, offset].every(Number.isFinite), stderr);
  assert(tp + (-16 - i) <= -1.5, 'Lineare Normalisierung auf −16 LUFS würde den Spitzenwert überschreiten');
  return `${fades},${target}:LRA=${Math.max(11, Math.ceil(lra))}:linear=true:` +
    `measured_I=${i}:measured_LRA=${lra}:measured_TP=${tp}:measured_thresh=${thresh}:offset=${offset}`;
}

async function trailer(browser, url) {
  const work = await mkdtemp(join(tmpdir(), 'nikolausabend-medien-'));
  try {
    const music = join(work, 'lyria-mix.wav');
    musicWav(music);
    const video = await recordTrailer(browser, url, work);
    const duration = Number(execFileSync('/usr/bin/ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video], { encoding: 'utf8' }));
    assert(duration >= trailerSeconds, `Rohaufnahme zu kurz (${duration}s)`);
    const tmp = join(work, 'trailer.mp4');
    execFileSync('/usr/bin/ffmpeg', ['-nostdin', '-v', 'error', '-threads', '2', '-ss', (duration - trailerSeconds).toFixed(3), '-i', video, '-i', music,
      '-map', '0:v:0', '-map', '1:a:0', '-t', String(trailerSeconds), '-vf', 'fps=25',
      '-c:v', 'libx264', '-threads', '4', '-preset', 'fast', '-crf', '19', '-maxrate', '2600k', '-bufsize', '5200k', '-pix_fmt', 'yuv420p',
      '-af', trailerAudioFilter(music), '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
      '-movflags', '+faststart', tmp], { stdio: 'inherit' });
    await copyFile(tmp, join(output, 'trailer.mp4'));
  } finally { await rm(work, { recursive: true, force: true }); }
}

const mode = process.argv[2];
if (process.argv.length > 3 || ![undefined, '--nur-screenshots', '--trailer'].includes(mode)) {
  throw Error('Aufruf: node tests/tools/media-capture.mjs [--nur-screenshots|--trailer]');
}
await mkdir(output, { recursive: true });
const srv = await preview(Number(process.env.SHIPIT_PORT ?? 18273));
let browser;
try {
  browser = await launch({ gpu: true });
  const cdp = await browser.newBrowserCDPSession();
  try { await cdp.send('SystemInfo.getInfo'); } finally { await cdp.detach(); }
  if (mode !== '--trailer') {
    await stills(browser, srv.url, false);
    await stills(browser, srv.url, true);
  }
  if (mode !== '--nur-screenshots') await trailer(browser, srv.url);
} finally {
  try { await browser?.close(); } finally { srv.stop(); }
}
