// R1-Medienprüfung bdcfbaa, angepasst an R2.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const media = resolve(process.env.MEDIA_OUT ?? 'media');
const scenes = ['titel', 'stube', 'puzzle', 'memory', 'simon', 'catch', 'stiefel', 'finale'];
for (const [prefix, w, h] of [['0', 1920, 1080], ['h', 1170, 2532]]) {
  for (const [i, scene] of scenes.entries()) {
    const name = `${prefix}${i + 1}-${scene}.png`;
    const png = await readFile(join(media, name));
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', name);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [w, h], name);
    console.log(`${name}: ${w}×${h}; ${png.length} Byte`);
  }
}
if (process.argv.includes('--nur-screenshots')) process.exit(0);
const mp4 = join(media, 'trailer.mp4');
const probe = execFileSync('/usr/bin/ffprobe', ['-v', 'error', '-show_entries',
  'stream=codec_name,codec_type,width,height,pix_fmt,r_frame_rate,nb_frames,duration,sample_rate,channels:format=duration,size',
  '-of', 'json', mp4], { encoding: 'utf8' });
console.log(probe);
const { streams, format } = JSON.parse(probe);
const video = streams.find(s => s.codec_type === 'video'), audio = streams.find(s => s.codec_type === 'audio');
assert.ok(video && audio);
assert.deepEqual([video.codec_name, video.pix_fmt, video.width, video.height, audio.codec_name], ['h264', 'yuv420p', 1920, 1080, 'aac']);
assert.ok(Number(format.duration) >= 30 && Number(format.duration) <= 45);
assert.ok(Math.abs(Number(video.duration) - Number(audio.duration)) < .1);
assert.ok((await stat(mp4)).size <= 15 * 1024 * 1024, 'Git-Hook: maximal 15 MiB');
const stream = await readFile(mp4);
let fastStart = false;
for (let offset = 0; offset + 8 <= stream.length;) {
  const size = stream.readUInt32BE(offset), tag = stream.toString('ascii', offset + 4, offset + 8);
  if (tag === 'moov') { fastStart = true; break; }
  if (tag === 'mdat' || size < 8) break;
  offset += size;
}
assert.ok(fastStart, 'moov muss vor mdat liegen (faststart)');
const meter = spawnSync('/usr/bin/ffmpeg', ['-hide_banner', '-nostdin', '-nostats', '-threads', '2', '-i', mp4,
  '-vn', '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8', stdio: ['ignore', 'ignore', 'pipe'] });
assert.equal(meter.status, 0, meter.stderr);
const i = Number([...meter.stderr.matchAll(/I:\s+([-\d.]+) LUFS/g)].at(-1)?.[1]);
assert.ok(Math.abs(i + 16) <= 1, `Trailer-Lautheit: ${i} LUFS`);
console.log(`Trailer-Lautheit: ${i} LUFS; +faststart`);
