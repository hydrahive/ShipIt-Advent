export interface Picture { file: string; title: string }
// Absolut auflösen: Die Adresse landet in der CSS-Variable --pz-picture. Eine relative url() darin
// löst der Browser gegen das Stylesheet (assets/…css) auf, nicht gegen die Seite → assets/puzzle/… (404/HTML).
const dir = new URL(`${import.meta.env.BASE_URL}puzzle/`, document.baseURI).href;

export async function loadPictures(signal: AbortSignal): Promise<Picture[]> {
  try {
    const response = await fetch(`${dir}bilder.json`, { signal });
    if (!response.ok) return [];
    const list: unknown = await response.json();
    if (!Array.isArray(list)) return [];
    return list.filter((entry): entry is Picture => typeof entry?.title === 'string' && entry.title.trim().length > 0
      && typeof entry.file === 'string' && /^[\p{L}\p{N}_ -]+(?:\.[\p{L}\p{N}_ -]+)*\.(?:webp|png|jpe?g|avif)$/iu.test(entry.file))
      .map(({ file, title }) => ({ file: `${dir}${encodeURIComponent(file)}`, title }));
  } catch { return []; }
}

const sessionIndex = new Map<string, number>();
export function nextIndex(kind: 'bilder' | 'canvas', length: number): number {
  const key = `nikolausabend.puzzle.${kind}`;
  let index = sessionIndex.get(key) ?? 0;
  try { index = Number(localStorage.getItem(key) ?? index); } catch { /* privat */ }
  return Number.isSafeInteger(index) && index >= 0 ? index % length : 0;
}
export function rememberNext(kind: 'bilder' | 'canvas', current: number): void {
  const key = `nikolausabend.puzzle.${kind}`;
  sessionIndex.set(key, current + 1);
  try { localStorage.setItem(key, String(current + 1)); } catch { /* privat */ }
}

const palettes = [
  ['Wintermond', '#102845', '#5a8698', '#214c59', '#fce6ad'],
  ['Abend am Waldrand', '#30243f', '#c67f88', '#494864', '#ffe1a9'],
  ['Schnee im Morgengrauen', '#183a48', '#599d95', '#28565c', '#fff1be'],
  ['Lichter in der Winternacht', '#22254d', '#7773a2', '#33396c', '#ffe5a0'],
];
export const fallbackCount = palettes.length;
const cache: Picture[] = [];

// Nur Laufzeitgrafik: kein heruntergeladenes oder eingechecktes Platzhalterbild.
export function placeholder(index: number): Picture {
  if (cache[index]) return cache[index];
  const [title, night, haze, pine, moon] = palettes[index];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 384;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createLinearGradient(0, 0, 0, 384);
  gradient.addColorStop(0, night); gradient.addColorStop(0.7, haze); gradient.addColorStop(1, '#eaf5ed');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 384, 384);
  const dot = (x: number, y: number, r: number, fill: string) => {
    ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fill();
  };
  const poly = (fill: string, ...points: [number, number][]) => {
    ctx.fillStyle = fill; ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath(); ctx.fill();
  };
  dot(index % 2 ? 80 : 298, 77, 42, `${moon}35`);
  dot(index % 2 ? 80 : 298, 77, 31, moon);
  for (let i = 0; i < 104; i++) dot((i * 197 + 21) % 384, (i * i * 67 + i * 7) % 324, 1 + i % 4 * 0.42, '#ffffffad');
  poly('#adcbd5', [0, 231], [70, 165], [110, 211], [167, 145], [274, 242], [384, 200], [384, 384], [0, 384]);
  poly('#eef6ed', [0, 302], [92, 274], [192, 292], [297, 252], [384, 278], [384, 384], [0, 384]);
  for (const [x, y, h] of [[36, 308, 123], [87, 293, 84], [142, 274, 56], [309, 294, 71], [354, 339, 133]]) {
    ctx.fillStyle = '#655360'; ctx.fillRect(x - 4, y - 25, 8, 24);
    for (let j = 2; j >= 0; j--) {
      const top = y - h + j * h / 5, w = h * (0.18 + j * 0.06);
      poly(pine, [x, top], [x - w, top + h / 2], [x + w, top + h / 2]);
      poly('#dbece8', [x, top], [x - w * 0.56, top + h * 0.28], [x + w * 0.38, top + h * 0.19]);
    }
  }
  // Warmes Häuschen und Nikolaus als klare Orientierungspunkte im Raster.
  ctx.fillStyle = '#995651'; ctx.fillRect(232, 240, 65, 53);
  ctx.fillRect(275, 211, 10, 28);
  poly('#593b50', [222, 243], [263, 211], [308, 243]);
  poly('#fffcf0', [221, 240], [262, 205], [309, 240], [295, 235], [262, 216], [230, 241]);
  ctx.fillStyle = moon; ctx.fillRect(239, 251, 16, 18); ctx.fillRect(271, 251, 16, 18);
  ctx.fillStyle = '#8c4a4b'; ctx.fillRect(246, 251, 2, 18); ctx.fillRect(278, 251, 2, 18);
  dot(171, 334, 24, '#733f54'); dot(210, 341, 29, '#b78251');
  dot(174, 315, 26, '#b5374d'); dot(174, 287, 22, '#fff3df'); dot(174, 280, 14, '#f4b99b');
  poly('#c94154', [150, 278], [162, 254], [178, 249], [195, 278]);
  dot(183, 250, 7, '#fff3df'); ctx.fillStyle = '#fff3df'; ctx.fillRect(150, 276, 45, 7);
  dot(168, 288, 1.8, night); dot(179, 288, 1.8, night); dot(174, 295, 4, '#df8c81');
  ctx.fillStyle = '#49384b'; ctx.fillRect(153, 324, 43, 7);
  ctx.fillStyle = moon; ctx.fillRect(170, 323, 9, 8);
  return cache[index] = { file: canvas.toDataURL(), title };
}
