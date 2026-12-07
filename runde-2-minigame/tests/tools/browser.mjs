// Gemeinsamer Browserstart für R2-Tests. GPU (Vulkan, R-GPU) für Sichtbares, SwiftShader nur für Logik.
// Immer unter tests/tools/mit-sperre.sh starten. Vite-Server auf eigenem Port ≥ 18200 (nie 18104).
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { assertPortFree } from './port-guard.mjs';

export const CHROME = process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome');
export const GPU_ARGS = ['--use-gl=angle', '--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface', '--ignore-gpu-blocklist'];
export const SW_ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

export async function launch({ gpu = false } = {}) {
  return chromium.launch({ executablePath: CHROME, args: gpu ? GPU_ARGS : SW_ARGS, timeout: 30000 });
}

/** Startet `vite preview` (dist muss gebaut sein) als eigene Prozessgruppe; stop() beendet per PID. */
export async function preview(port = Number(process.env.SHIPIT_PORT ?? 18240)) {
  await assertPortFree(port);
  const child = spawn('node', ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort', '--bypass-lock'],
    { detached: true, stdio: 'ignore' });
  const url = `http://127.0.0.1:${port}/`;
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(url)).ok) break; } catch { /* startet noch */ }
    await new Promise(r => setTimeout(r, 200));
  }
  return { url, stop: () => { try { process.kill(-child.pid); } catch { /* schon weg */ } } };
}
