// Prüft, ob Baum, alle Päckchen und Fenster im Startausschnitt liegen (Projektion, keine Bildbewertung).
//   bash tests/tools/mit-sperre.sh node tests/tools/ausschnitt.mjs
import { launch, preview } from './browser.mjs';
const srv = await preview(Number(process.env.SHIPIT_PORT ?? 18247));
const browser = await launch();
let ok = true;
try {
  for (const [w, h] of [[1280, 720], [390, 844], [360, 640], [844, 390], [768, 1024]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto(srv.url + '?q=low');
    await page.waitForFunction(() => window.__SHIPIT_TUNE__?.renderer.info.render.calls > 0);
    await page.waitForTimeout(500);
    const r = await page.evaluate(() => {
      const { ctx, world } = window.__R2__, THREE_V = ctx.camera.position.constructor;
      const inView = (o) => { const b = new (o.constructor.prototype.isObject3D ? Object : Object)(); const box = [];
        o.updateWorldMatrix(true, true); const v = new THREE_V(); const pts = [];
        o.traverse(m => { if (m.geometry) { m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox;
          for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) pts.push(v.set(x, y, z).applyMatrix4(m.matrixWorld).project(ctx.camera).clone()); } });
        const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
        return { minX: +Math.min(...xs).toFixed(2), maxX: +Math.max(...xs).toFixed(2), minY: +Math.min(...ys).toFixed(2), maxY: +Math.max(...ys).toFixed(2) }; };
      const out = {};
      for (const p of world.presents) out[p.id] = inView(p.root);
      const tree = ctx.scene.getObjectByName('tree'); if (tree) out.tree = inView(tree);
      const win = new THREE_V(0.9, 1.45, -2.5).project(ctx.camera); const wl = new THREE_V(0.2, 1.45, -2.5).project(ctx.camera);
      out.fensterMitte = { x: +win.x.toFixed(2), y: +win.y.toFixed(2), linkeKante: +wl.x.toFixed(2) };
      return out;
    });
    const bad = Object.entries(r).filter(([k]) => k !== 'fensterMitte').filter(([k, b]) => k === 'tree' ? (b.minX < -1.02 || b.maxX > 1.02) : (b.minX < -1 || b.maxX > 1 || b.minY < -1 || b.maxY > 1));
    const fenster = r.fensterMitte; if (fenster.linkeKante > 0.9 || fenster.x > 1.6) bad.push(['fenster (< 50 % sichtbar)', fenster]);
    if (bad.length) ok = false;
    console.log(`${w}×${h}`, bad.length ? 'AUSSERHALB: ' + bad.map(([k, b]) => `${k} ${JSON.stringify(b)}`).join(' | ') : 'alle 5 Päckchen + Baum (seitlich) im Bild', 'Baum', JSON.stringify(r.tree), 'Fenstermitte', JSON.stringify(r.fensterMitte));
    await page.close();
  }
} finally { await browser.close(); srv.stop(); }
process.exit(ok ? 0 : 1);
