// node tests/tools/media-verify.mjs — technische Abnahme und Kontaktbogen
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('../../', import.meta.url));
const gitDir = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: project, encoding: 'utf8' }).trim();
const work = resolve(process.env.SHIPIT_SCREENSHOTS ?? join(dirname(gitDir), '_work', 'media'));
const media = resolve(process.env.MEDIA_OUT ?? join(project, 'media'));
await mkdir(work, { recursive: true });
for (const name of [1, 2, 3].map(i => `screenshot-${i}.png`)) {
  const png = await readFile(join(media, name));
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1920, 1080]);
  assert.ok(png.length < 4 * 1024 * 1024);
  console.log(`${name}: 1920×1080; ${png.length} Byte`);
}
if (process.argv.includes('--nur-screenshots')) process.exit(0);
const mp4 = join(media, 'trailer.mp4');
const probe = execFileSync('/usr/bin/ffprobe', ['-v', 'error', '-show_entries',
  'stream=codec_name,codec_type,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels:format=duration,size', '-of', 'json', mp4],
{ encoding: 'utf8' });
await writeFile(join(work, 'ffprobe.json'), probe);
const { streams, format } = JSON.parse(probe), video = streams.find(s => s.codec_type === 'video'), audio = streams.find(s => s.codec_type === 'audio');
assert.ok(video && audio, 'Video- und Audiospur erforderlich');
assert.deepEqual([video.codec_name, video.width, video.height, audio.codec_name], ['h264', 1920, 1080, 'aac']);
assert.ok(['24/1', '30/1'].includes(video.r_frame_rate));
assert.ok(Number(format.duration) >= 20 && Number(format.duration) <= 30.001);
assert.ok(Math.abs(Number(video.duration) - Number(audio.duration)) < .1);
assert.ok((await stat(mp4)).size <= 15 * 1024 * 1024, 'Git-Hook: maximal 15 MiB');
console.log(probe);
// Stichproben relativ zur Videolänge, auch bei 20–30 s gültig.
const times = [.06,.21,.36,.48,.66,.92].map(f => (f * Number(video.duration)).toFixed(2));
const filters = times.map((_, i) => `[${i}:v]scale=640:360,tpad=stop_mode=clone:stop=1[v${i}]`).join(';');
const layout = '0_0|640_0|1280_0|0_360|640_360|1280_360';
execFileSync('/usr/bin/ffmpeg', ['-y', '-v', 'error', '-filter_complex_threads', '2',
  ...times.flatMap(t => ['-ss', t, '-threads', '1', '-i', mp4]), '-filter_complex',
  `${filters};${times.map((_, i) => `[v${i}]`).join('')}xstack=inputs=6:layout=${layout}[out]`,
  '-map', '[out]', '-frames:v', '1', '-threads', '1', join(work, 'kontakt.png')], { stdio: 'inherit' });
console.log(`Kontaktbogen: ${join(work, 'kontakt.png')} (${times.join(', ')} s)`);
