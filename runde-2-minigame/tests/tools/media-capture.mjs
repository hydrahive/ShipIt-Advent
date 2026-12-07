// R1-Medienwerkzeug bdcfbaa, angepasst an R2 und ANGLE/Vulkan in Echtzeit.
import assert from 'node:assert/strict';
import { copyFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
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
    await at(16); await open(page, 'memory'); await memoryMove(page);
    await at(20); await solve(page); await close(page);
    await at(21.5); await open(page, 'simon'); await playShot(page, 'simon');
    await at(26); await solve(page); await close(page);
    await at(28); await open(page, 'puzzle'); await puzzleMove(page);
    await at(31); await solve(page); await page.locator('.pz-cheer:not([hidden])').waitFor();
    await at(34); await close(page); await finale(page).waitFor();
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

async function musicWav(browser, target) {
  // Virtueller, nur für die Aufnahme gebauter Einstiegspunkt. Keine Kopie der Noten oder Synthese.
  const source = `
    import { createGraph } from ${JSON.stringify(resolve('src/audio/graph.ts'))};
    import { scheduleWindow, trackInput } from ${JSON.stringify(resolve('src/audio/score.ts'))};
    import { desk } from ${JSON.stringify(resolve('src/audio/scores/stille-nacht.ts'))};
    window.renderMediaMusic = async seconds => {
      const rate = 48000, ctx = new OfflineAudioContext(2, seconds * rate, rate);
      const { synth, outsideMusic } = createGraph(ctx);
      const gain = trackInput(ctx, outsideMusic, desk).gain;
      scheduleWindow(desk, synth, gain, 0, 0, seconds);
      const samples = await ctx.startRendering();
      const wav = new Uint8Array(44 + samples.length * 4), h = new DataView(wav.buffer);
      const tag = (i, s) => wav.set(new TextEncoder().encode(s), i);
      const u16 = (i, v) => h.setUint16(i, v, true), u32 = (i, v) => h.setUint32(i, v, true);
      tag(0,'RIFF'); u32(4,wav.length - 8); tag(8,'WAVEfmt '); u32(16,16); u16(20,1);
      u16(22,2); u32(24,rate); u32(28,rate * 4); u16(32,4); u16(34,16);
      tag(36,'data'); u32(40,wav.length - 44);
      const channels = [samples.getChannelData(0), samples.getChannelData(1)];
      for (let i = 0; i < samples.length; i++) for (let c = 0; c < 2; c++) {
        h.setInt16(44 + (i * 2 + c) * 2, Math.round(Math.max(-1, Math.min(1, channels[c][i])) * 32767), true);
      }
      const reader = new FileReader();
      return new Promise((ok, fail) => {
        reader.onerror = fail;
        reader.onload = () => ok(reader.result.split(',')[1]);
        reader.readAsDataURL(new Blob([wav], { type: 'audio/wav' }));
      });
    };`;
  const { build } = await import('vite');
  const entry = 'r2-offline-music';
  const bundle = await build({ configFile: false, publicDir: false, logLevel: 'error', plugins: [{ name: entry,
    resolveId: id => id === entry ? `\0${entry}` : undefined, load: id => id === `\0${entry}` ? source : undefined }],
    build: { write: false, lib: { entry, name: 'R2OfflineMusic', formats: ['iife'] } } });
  const page = await browser.newPage();
  try {
    await page.addScriptTag({ content: bundle[0].output.find(item => item.type === 'chunk').code });
    const data = await page.evaluate(s => window.renderMediaMusic(s), trailerSeconds);
    await writeFile(target, Buffer.from(data, 'base64'));
  } finally { await page.close(); }
}

async function trailer(browser, url) {
  const work = await mkdtemp(join(tmpdir(), 'nikolausabend-medien-'));
  try {
    const video = await recordTrailer(browser, url, work);
    const music = join(work, 'stille-nacht.wav');
    await musicWav(browser, music);
    const duration = Number(execFileSync('/usr/bin/ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video], { encoding: 'utf8' }));
    assert(duration >= trailerSeconds, `Rohaufnahme zu kurz (${duration}s)`);
    const tmp = join(work, 'trailer.mp4');
    execFileSync('/usr/bin/ffmpeg', ['-nostdin', '-v', 'error', '-threads', '2', '-ss', (duration - trailerSeconds).toFixed(3), '-i', video, '-i', music,
      '-map', '0:v:0', '-map', '1:a:0', '-t', String(trailerSeconds), '-vf', 'fps=25',
      '-c:v', 'libx264', '-threads', '4', '-preset', 'fast', '-crf', '19', '-maxrate', '2600k', '-bufsize', '5200k', '-pix_fmt', 'yuv420p',
      '-af', `afade=t=in:d=1,afade=t=out:st=${trailerSeconds - 1}:d=1,loudnorm=I=-16:LRA=11:TP=-1.5`, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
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
