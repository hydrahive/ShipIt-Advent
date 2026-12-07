// R1 drawcall-breakdown.mjs, für R2: tatsächliche Calls pro Renderpass und Szenengruppe.
// SHIPIT_PORT=18288 bash <mit-sperre.sh> node tests/tools/drawcall-breakdown.mjs [qualität]
import { launch, preview } from './browser.mjs';
import { watchGpuPage, waitForGpuPage } from './gpu-page.mjs';

const q = process.argv[2] ?? 'high';
const srv = await preview();
let browser;
try {
  browser = await launch({ gpu: true });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await watchGpuPage(page);
  await page.goto(`${srv.url}?q=${q}&titel=0`);
  await waitForGpuPage(page);
  await page.waitForFunction(() => !window.__SHIPIT_TUNE__.scene.getObjectByName('nikolaus-schlitten')?.visible);
  await page.waitForTimeout(600);
  const out = await page.evaluate(() => new Promise(resolve => {
    const { renderer } = window.__SHIPIT_TUNE__;
    requestAnimationFrame(() => {
      const original = renderer.renderBufferDirect;
      const calls = new Map();
      renderer.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
        const before = renderer.info.render.calls;
        original.call(this, camera, scene, geometry, material, object, group);
        const n = renderer.info.render.calls - before;
        if (!n) return;
        const path = [];
        for (let o = object; o && !o.isScene; o = o.parent) path.unshift(o.name || o.type);
        const pass = scene === null ? 'Schatten' : object.parent === null ? 'Post-FX' : 'Szene';
        const key = `${pass} / ${pass === 'Post-FX' ? material.type : path.slice(0, 2).join(' / ')}`;
        calls.set(key, (calls.get(key) ?? 0) + n);
      };
      requestAnimationFrame(() => {
        renderer.renderBufferDirect = original;
        const total = renderer.info.render.calls;
        const sum = [...calls.values()].reduce((a, b) => a + b, 0);
        resolve({ total, sum, calls: Object.fromEntries([...calls].sort(([a], [b]) => a.localeCompare(b))) });
      });
    });
  }));
  console.log(JSON.stringify(out, null, 2));
  if (out.total !== out.sum || out.total === 0) process.exitCode = 1;
} finally { await browser?.close(); srv.stop(); }
