import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { readFile, readdir, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { assertPortFree } from './tools/port-guard.mjs';

// Auch auf Pages stammen die sieben Dateien unverändert aus dem statischen Build.
export async function inspectFiles() {
  const dir = 'dist/audio/music';
  const files = ['stube', 'puzzle', 'memory', 'simon', 'fangen', 'stiefel', 'finale'].map(id => `${id}.mp3`);
  assert.deepEqual((await readdir(dir)).sort(), [...files].sort());
  const result = [];
  for (const file of files) {
    const path = `${dir}/${file}`;
    const bytes = (await stat(path)).size;
    const seconds = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration',
      '-of', 'default=noprint_wrappers=1:nokey=1', path], { encoding: 'utf8' }));
    const analysis = spawnSync('ffmpeg', ['-nostdin', '-hide_banner', '-nostats', '-i', path,
      '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' });
    if (analysis.error) throw analysis.error;
    assert.equal(analysis.status, 0, analysis.stderr);
    const lufs = Number(analysis.stderr.split('Summary:').at(-1).match(/\bI:\s*(-?\d+\.\d+)\s+LUFS/)?.[1]);
    assert(seconds >= 45 && seconds <= 90, `${file}: Dauer ${seconds} s`);
    assert(lufs >= -19 && lufs <= -17, `${file}: ${lufs} LUFS`);
    result.push({ file, seconds, bytes, lufs });
    console.log(`${file}: ${seconds.toFixed(2)} s, ${lufs.toFixed(1)} LUFS, ${bytes} B`);
  }
  const bytes = result.reduce((sum, file) => sum + file.bytes, 0);
  assert(bytes <= 6_000_000, `${bytes} B > 6 MB`);
  console.log(`MP3-Summe: ${bytes} B`);
  return result;
}

const prefix = '/ShipIt-Advent/runde-2/';
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mp3': 'audio/mpeg',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
export async function serveNestedDist() {
  const port = Number(process.env.SHIPIT_PORT ?? 18252);
  assert(Number.isInteger(port) && port >= 18200 && port <= 65535);
  await assertPortFree(port);
  const root = resolve('dist');
  const server = createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (!path.startsWith(prefix)) { res.writeHead(404).end(); return; }
      const file = resolve(root, path.slice(prefix.length) || 'index.html');
      if (!file.startsWith(`${root}${sep}`)) { res.writeHead(404).end(); return; }
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
    } catch (error) {
      res.writeHead(['ENOENT', 'ENOTDIR', 'EISDIR'].includes(error.code) ? 404 : 500).end();
    }
  });
  server.listen(port, '127.0.0.1');
  await once(server, 'listening');
  return { url: `http://127.0.0.1:${port}${prefix}`, prefix, stop: () => new Promise(resolve => server.close(resolve)) };
}
