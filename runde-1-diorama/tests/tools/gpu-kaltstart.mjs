// Run under mit-sperre.sh. Each case launches a fresh browser/profile.
import { chromium } from 'playwright-core';
import { join } from 'node:path';
import { watchGpuPage, waitForGpuPage } from './gpu-page.mjs';

const variants = {
  'vulkan-ohne-surface': ['vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface'],
  'vulkan-mit-surface': ['vulkan', '--enable-features=Vulkan'],
  gl: ['gl'], swiftshader: ['swiftshader', '--enable-unsafe-swiftshader'],
};
for (const item of process.argv.slice(2)) {
  const [backend, target, repeats = 1] = item.split('|');
  for (let run = 1; run <= repeats; run++) {
    const [angle, ...flags] = variants[backend];
    const result = { backend, target, run };
    let browser;
    try {
      browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'),
        args: ['--use-gl=angle', `--use-angle=${angle}`, ...flags, '--ignore-gpu-blocklist', '--enable-logging=stderr', '--v=1'], timeout: 20000 });
      const cdp = await browser.newBrowserCDPSession();
      const { gpu } = await cdp.send('SystemInfo.getInfo');
      result.system = { devices: gpu.devices, renderer: gpu.auxAttributes?.glRenderer, status: gpu.featureStatus?.webgl2 };
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
      result.errors = [];
      page.on('console', m => { if (m.type() === 'error') result.errors.push(m.text()); });
      page.on('pageerror', e => result.errors.push(e.message));
      page.on('crash', () => { result.pageCrash = true; });
      await watchGpuPage(page);
      if (target === 'minimal') {
        const html = `<canvas width="1280" height="720"></canvas><script>
          const gl = document.querySelector('canvas').getContext('webgl2', { antialias: true });
          const frame = () => { if(gl) { gl.clearColor(.15,.3,.45,1); gl.clear(gl.COLOR_BUFFER_BIT); } requestAnimationFrame(frame); }; frame();
        </script>`;
        await page.goto(`data:text/html,${encodeURIComponent(html)}`);
      } else {
        await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 25000 });
      }
      await page.waitForTimeout(3800);
      result.page = await page.evaluate(() => {
        const r = window.__SHIPIT_TUNE__?.renderer;
        const gl = r?.getContext() ?? window.__gpuPage.contexts[0];
        const ext = gl?.getExtension('WEBGL_debug_renderer_info');
        return { renderer: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL), events: window.__gpuPage.events,
          lost: gl?.isContextLost(), calls: r?.info.render.calls, timings: performance.getEntriesByType('measure').map(e => [e.name, Math.round(e.duration)]) };
      });
      if (target !== 'minimal' && result.page.calls > 0) result.stable = await waitForGpuPage(page, { timeoutMs: 8000 });
    } catch (error) { result.failure = String(error); }
    finally { await browser?.close(); console.log(JSON.stringify(result)); }
  }
}
