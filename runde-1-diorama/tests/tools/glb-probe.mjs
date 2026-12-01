// GLB-Probe-Render (Lead): node tests/tools/glb-probe.mjs <pfad-relativ-zu-shipitgithub> <ausgabe-präfix>. Drei Ansichten, Dreieckszahl.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';

const root = new URL('../../../', import.meta.url).pathname; // shipitgithub/ (Datei liegt in runde-1-diorama/tests/tools/)
const glb = process.argv[2], out = process.argv[3];
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.glb': 'model/gltf-binary' };
const page = `<!doctype html><body style="margin:0"><script type="importmap">{"imports":{"three":"/runde-1-diorama/node_modules/three/build/three.module.js","three/addons/":"/runde-1-diorama/node_modules/three/examples/jsm/"}}</script>
<script type="module">
import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
const r = new THREE.WebGLRenderer({antialias:true}); r.setSize(900,900); r.toneMapping = THREE.AgXToneMapping; document.body.appendChild(r.domElement);
const s = new THREE.Scene(); s.background = new THREE.Color(0x30343c); s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture;
const l = new THREE.DirectionalLight(0xffffff, 2); l.position.set(2,3,3); s.add(l);
const c = new THREE.PerspectiveCamera(30,1,.1,100);
const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/${glb}'); s.add(g.scene);
const views = [[0,1,4.2],[3,1.2,3],[-3.5,1,-1.5]]; const shots = [];
for (const v of views) { c.position.set(...v); c.lookAt(0,.9,0); r.render(s,c); shots.push(r.domElement.toDataURL('image/png')); }
let tris = 0; g.scene.traverse(o => { if (o.isMesh) tris += o.geometry.index ? o.geometry.index.count/3 : o.geometry.attributes.position.count/3; });
window.__done = { shots, tris };
</script>`;
const server = createServer(async (req, res) => {
  if (req.url === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(page); }
  try { const b = await readFile(join(root, decodeURIComponent(req.url))); res.writeHead(200, { 'content-type': types[extname(req.url)] ?? 'application/octet-stream' }); res.end(b); }
  catch { console.log('[404]', req.url); res.writeHead(404); res.end(); }
}).listen(Number(process.env.PROBE_PORT ?? 18290), '127.0.0.1');
const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => console.log('[browser]', m.type(), m.text())); p.on('requestfailed', r => console.log('[req-fail]', r.url()));
  await p.goto('http://127.0.0.1:' + (process.env.PROBE_PORT ?? 18290) + '/'); await p.waitForFunction(() => window.__done, null, { timeout: 60000 }).catch(e => { console.log('errs', errs); throw e; });
  const { shots, tris } = await p.evaluate(() => window.__done);
  const { writeFile } = await import('node:fs/promises');
  for (const [i, s] of shots.entries()) await writeFile(`${out}-${i}.png`, Buffer.from(s.split(',')[1], 'base64'));
  console.log('Dreiecke', tris, 'Fehler', errs.length, errs);
} finally { await b.close(); server.close(); }
