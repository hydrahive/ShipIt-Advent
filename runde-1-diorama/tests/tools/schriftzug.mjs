// SHIPIT_URL=http://127.0.0.1:18246 SHIPIT_SCREENSHOTS=... node tests/tools/schriftzug.mjs
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const output = process.env.SHIPIT_SCREENSHOTS;
const url = new URL(process.env.SHIPIT_URL);
assert.ok(output);
url.searchParams.set('debug', '');
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'),
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  for (const [width, height] of [[1920, 1080], [1280, 720], [900, 600]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(url.href, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__SHIPIT__?.info().render.calls > 0);
    await page.addStyleTag({ content: '#debug-panel { visibility: hidden }' });
    const card = page.locator('#christmas-card');
    assert.equal(await card.getAttribute('aria-hidden'), 'false');
    assert.equal(await page.locator('#card-greeting').innerText(), 'Wir wünschen dir und deiner Familie\nein frohes Weihnachtsfest');
    assert.equal(await page.locator('#card-signature').textContent(), 'Till, Bibi und Hydra');
    await page.locator('#card-brand').evaluate(i => i.decode());
    for (const q of ['low', 'medium', 'high']) {
      await page.selectOption('#quality', q);
      assert.equal(await card.isVisible(), true);
      const boxes = await page.evaluate(() => ['#card-greeting', '#card-signature', '#card-brand', '#desk-menu'].map(id => {
        const { left, right, top, bottom } = document.querySelector(id).getBoundingClientRect();
        return { left, right, top, bottom };
      }));
      for (const box of boxes) assert.ok(box.left >= 0 && box.right <= width && box.top >= 0 && box.bottom <= height, `${width}x${height} ${q} außerhalb: ${JSON.stringify(boxes)}`);
      const [, sign, logo, menu] = boxes;
      for (const b of [logo, menu]) assert.ok(sign.right <= b.left || sign.left >= b.right || sign.bottom <= b.top || sign.top >= b.bottom, `${width}x${height} ${q} Überlappung: ${JSON.stringify(boxes)}`);
    }
    await page.selectOption('#quality', 'medium');
    await page.evaluate(() => document.fonts.ready);
    const path = join(output, `schreibtisch-${width}x${height}.png`);
    await page.screenshot({ path, scale: 'css' });
    await page.click('#start');
    assert.equal(await card.getAttribute('aria-hidden'), 'true');
    await page.evaluate(() => window.__SHIPIT__.skipFlyin());
    await page.keyboard.press('Escape');
    await page.click('#return-desk');
    await page.waitForFunction(() => window.__SHIPIT__.state() === 'desk');
    assert.equal(await card.getAttribute('aria-hidden'), 'false');
    assert.deepEqual(errors, []);
    console.log(`${width}×${height}: drei Qualitätsstufen, keine Überlappung, Logo dekodiert, Ausblenden/Rückkehr OK · ${path}`);
    await page.close();
  }
} finally { await browser.close(); }
