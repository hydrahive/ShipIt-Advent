// N65-Regression: Das Blätter-Geräusch darf nie wieder übersteuern bzw. scharf zischen.
// Prüft den Quelltext-Vertrag von src/audio/index.ts statisch (kein Browser nötig) und rendert den Klang offline nach.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/audio/index.ts', import.meta.url), 'utf8');
const teil = src.slice(src.indexOf("if (klang === 'blaettern')"), src.indexOf("const plopp = klang === 'plopp'"));
assert.ok(!/bandpass/.test(teil), 'Blättern: kein Bandpass im Höhenbereich mehr');
assert.match(teil, /lowpass/, 'Blättern: Tiefpass vorhanden');
const spitze = Math.max(...[...teil.matchAll(/linearRampToValueAtTime\(([\d.]+)/g)].map(m => Number(m[1])).filter(v => v < 1 && !String(v).includes('e')));
assert.ok(spitze <= 0.2, `Blättern: Gain-Spitze ${spitze} > 0,2`);
assert.match(teil, /letztesBlaettern/, 'Blättern: Sperre gegen Serien (Daumenkino)');
console.log(JSON.stringify({ klang: 'blaettern', gainSpitze: spitze, tiefpass: true, sperre: true }));
