// GPU_CAPTURE_DIR=… node tests/tools/gpu-repro.mjs
// Laeuft ohne Spielcode, Assets, App-Shader-Patches oder Post-FX.
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { assertPortFree } from './port-guard.mjs';

const project = fileURLToPath(new URL('../../', import.meta.url));
const port = Number(process.env.GPU_REPRO_PORT ?? 18292);
const url = `http://127.0.0.1:${port}/gpu-repro.html`;
const capture = process.env.GPU_CAPTURE_DIR;
const crowns = capture && JSON.parse(await readFile(join(capture, 'crowns.json'), 'utf8'));
const pairs = capture ? await Promise.all([45, 46].map(async (n) => Promise.all(['v', 'f'].map(s => readFile(join(capture, `fail-${n}-${s}.glsl`), 'utf8'))))) : [];
await assertPortFree(port);
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], { cwd: project, detached: true });
try {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Vite-Start: Timeout')), 10000);
    server.stdout.on('data', chunk => { if (chunk.includes(`127.0.0.1:${port}`)) { clearTimeout(timer); resolve(); } });
    server.on('exit', code => { clearTimeout(timer); reject(new Error(`Vite beendet: ${code}`)); });
    server.on('error', error => { clearTimeout(timer); reject(error); });
  });
  for (const backend of ['vulkan', 'swiftshader']) {
    const browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'),
      args: ['--use-gl=angle', `--use-angle=${backend}`, ...(backend === 'vulkan' ?
        ['--enable-features=Vulkan', '--disable-vulkan-surface', '--ignore-gpu-blocklist', '--disable-frame-rate-limit=false'] : ['--enable-unsafe-swiftshader'])],
    });
    try {
      const page = await browser.newPage({ viewport: { width: 640, height: 480 } });
      const errors = [];
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', e => errors.push(e.message));
      await page.route(url, route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><title>GPU-Repro</title>' }));
      await page.goto(url);
      const rows = await page.evaluate(async ({ crowns, pairs }) => {
        const T = await import('/node_modules/three/build/three.module.js');
        const probe = document.createElement('canvas').getContext('webgl2');
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const gpu = ext && probe.getParameter(ext.UNMASKED_RENDERER_WEBGL);
        const gl = probe;
        const rows = [];
        // Reproduziert zusätzlich exakt die eingesandten App-Programme, ohne App-Draws.
        for (const [i, pair] of pairs.entries()) {
          const shaders = pair.map((source, i) => {
            const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
            gl.shaderSource(s, source); gl.compileShader(s); return s;
          });
          const program = gl.createProgram();
          for (const s of shaders) gl.attachShader(program, s);
          gl.bindAttribLocation(program, 0, 'position'); gl.linkProgram(program);
          rows.push({ variant: `GLSL-${45 + i}`, links: 1, failures: Number(!gl.getProgramParameter(program, gl.LINK_STATUS)),
            compiled: shaders.map(s => gl.getShaderParameter(s, gl.COMPILE_STATUS)), log: gl.getProgramInfoLog(program) });
          gl.deleteProgram(program); for (const s of shaders) gl.deleteShader(s);
        }
        const variants = [
          ['Plane-DoubleSide', T.DoubleSide, null, null, 0],
          ['Plane-FrontSide', T.FrontSide, null, null, 0],
          ['Plane-DoubleSide-shadowFront', T.DoubleSide, T.FrontSide, null, 0],
          ['Plane-DoubleSide-Instancing', T.DoubleSide, null, null, 35],
          ...(crowns ? [
            ['Dorfbaum-DoubleSide', T.DoubleSide, null, crowns.tree, 0],
            ['Wald-DoubleSide', T.DoubleSide, null, crowns.forest, 0],
            ['Wald-DoubleSide-Instancing', T.DoubleSide, null, crowns.forest, crowns.instances],
          ] : []),
        ];
        for (const [variant, side, shadowSide, positions, count] of variants) {
          const renderer = new T.WebGLRenderer();
          renderer.setSize(640, 480);
          renderer.shadowMap.enabled = true;
          renderer.shadowMap.type = T.PCFShadowMap;
          const gl = renderer.getContext();
          const original = gl.linkProgram.bind(gl);
          let links = 0, failures = 0;
          gl.linkProgram = program => { links++; original(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) failures++; };
          const camera = new T.PerspectiveCamera(54, 4 / 3, .1, 150);
          camera.position.set(13, 16, 23); camera.lookAt(0, 3, 0);
          const scene = new T.Scene(); scene.background = new T.Color(0x536879);
          const sun = new T.DirectionalLight(0xffefd0, 3); sun.position.set(13, 19, 7); sun.castShadow = true;
          sun.shadow.mapSize.set(1024, 1024);
          Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20 });
          scene.add(sun, new T.HemisphereLight(0xe4eeff, 0x8f8e81, 1));
          const ground = new T.Mesh(new T.PlaneGeometry(45, 45), new T.MeshStandardMaterial({ color: 0xc3ced3 }));
          ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
          const geometry = positions ? new T.BufferGeometry() : new T.PlaneGeometry(5, 6);
          if (positions) { geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3)); geometry.computeVertexNormals(); }
          const material = new T.MeshStandardMaterial({ color: 0x34604a, side, shadowSide });
          const object = count ? new T.InstancedMesh(geometry, material, count) : new T.Mesh(geometry, material);
          if (count) {
            const matrix = new T.Matrix4();
            for (let i = 0; i < count; i++) object.setMatrixAt(i, matrix.makeTranslation((i % 7 - 3) * 2.8, positions ? 0 : 3.2, (Math.floor(i / 7) - 2) * 2.8));
          } else if (!positions) object.position.y = 3.2;
          object.castShadow = true; object.receiveShadow = true;
          links = failures = 0;
          scene.add(object); renderer.render(scene, camera); gl.finish();
          rows.push({ variant, links, failures, shadowMap: sun.shadow.map?.width ?? 0 });
          geometry.dispose(); material.dispose(); ground.geometry.dispose(); ground.material.dispose();
          object.dispose?.(); sun.shadow.dispose(); renderer.dispose(); renderer.forceContextLoss();
        }
        return { gpu, rows };
      }, { crowns, pairs });
      console.log(JSON.stringify({ backend, ...rows, consoleErrors: errors }, null, 2));
    } finally { await browser.close(); }
  }
} finally {
  if (server.exitCode === null) process.kill(-server.pid, 'SIGTERM');
}
