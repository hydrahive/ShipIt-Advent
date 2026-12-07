// Eigengezeichnete Inline-SVGs, ohne externe Dateien. Logisches Spielfeld: 360 × 360.
export const CENTER = 180;
export const PIVOT = 39;
export const LENGTH = 93;
export const RIM = 240;
export const OPENING = 29;

export const treats = [
  { name: 'Walnuss', art: '<path fill="#d5a075" stroke="#79482e" stroke-width="1.7" d="M-11 0Q-13-7-6-10Q-3-14 3-11Q11-11 12-4Q16 3 10 8Q6 13-1 11Q-9 13-11 5Z"/><path fill="none" stroke="#8d5237" stroke-linecap="round" stroke-width="1.4" d="M-2-10Q5-7 0-3T2 4Q5 7 1 11M-8 0l3 2-1 4M6-6l3 3"/>' },
  { name: 'Mandarine', art: '<ellipse rx="12" ry="10" fill="#fc9f36" stroke="#a64724" stroke-width="1.5"/><path d="M-9-2q3-5 8-5" fill="none" stroke="#ffcf78" stroke-width="2" stroke-linecap="round"/><path d="M-1-8q2-9 10-6q-2 6-10 6Z" fill="#75a865"/>' },
  { name: 'Apfel', art: '<path fill="#e55456" stroke="#973246" stroke-width="1.5" d="M0-7C-14-16-16-1-9 8Q-4 14 0 11Q5 14 10 7C15-3 13-15 0-7Z"/><path d="M-1-8l2-7m0 4q5-6 10-3q-3 5-10 3Z" fill="#8eb16d" stroke="#53683c" stroke-width="1.4"/><path d="M-9-3q0-4 4-5" stroke="#ffb79c" stroke-width="1.6" fill="none" stroke-linecap="round"/>' },
  { name: 'Lebkuchen', art: '<path fill="#be7a4d" stroke="#743d31" stroke-width="1.6" d="M0-7C-11-18-20-4-10 4L0 13 10 4C20-4 11-18 0-7Z"/><path fill="none" stroke="#fff0c8" stroke-width="1.6" stroke-linejoin="round" d="M0-4C-8-13-14-4-7 2L0 8 7 2C14-4 8-13 0-4Z"/>' },
  { name: 'Zuckerstange', art: '<path fill="none" stroke="#823044" stroke-width="9" stroke-linecap="round" d="M-1 10l5-16q2-7-4-8q-5-1-7 4"/><path fill="none" stroke="#fff4de" stroke-width="6.5" stroke-linecap="round" d="M-1 10l5-16q2-7-4-8q-5-1-7 4"/><path fill="none" stroke="#e45c65" stroke-width="6.5" stroke-dasharray="3 4" d="M-1 9l5-15q2-7-4-8q-5-1-7 4"/>' },
];

export const scene = `<svg class="stiefel-art" viewBox="0 0 360 360" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="sf-night" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#182638"/><stop offset="1" stop-color="#344e60"/></linearGradient>
    <linearGradient id="sf-boot" x2="1" y2="1"><stop stop-color="#f17061"/><stop offset=".55" stop-color="#c23f4c"/><stop offset="1" stop-color="#8d2942"/></linearGradient>
    <linearGradient id="sf-fur" x2="0" y2="1"><stop stop-color="#fff5dd"/><stop offset="1" stop-color="#e4c4a0"/></linearGradient>
    <radialGradient id="sf-glow"><stop stop-color="#ffc17b" stop-opacity=".35"/><stop offset="1" stop-color="#ffc17b" stop-opacity="0"/></radialGradient>
  </defs>
  <path fill="url(#sf-night)" d="M0 0h360v360H0z"/>
  <path d="M17 302V89a163 87 0 0 1 326 0v213" fill="none" stroke="#ca9d75" stroke-opacity=".29" stroke-width="2"/>
  <path fill="#51697a" d="M0 267l35-43 35 25 43-59 46 58 42-31 34 31 56-46 69 55v51H0z"/>
  <path fill="#627c8b" d="M0 279l58-33 33 23 85-22 60 17 61-30 63 18v67H0z"/>
  <path fill="#354d5c" d="M25 295l16-25h-9l14-26h-6l10-25 11 25h-7l15 26h-8l15 25zM286 291l14-24h-8l16-26h-8l11-25 12 25h-8l14 26h-7l15 24z"/>
  <path fill="#566a6c" d="M0 289q99-28 173 1t187-6v76H0z"/><path fill="#253947" fill-opacity=".65" d="M0 321q84-15 179 3t181-8v44H0z"/>
  <circle cx="291" cy="79" r="34" fill="url(#sf-glow)"/><path fill="#f2d394" d="M291 66a14 14 0 1 0 12 22 15 15 0 0 1-12-22z"/>
  <g fill="#fce0a7" opacity=".7"><path d="M50 72l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM314 130l1 3 3 1-3 1-1 3-1-3-3-1 3-1zM74 164l2 4 4 2-4 2-2 4-2-4-4-2 4-2zM241 62l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/><circle cx="103" cy="83" r="1.5"/><circle cx="30" cy="130" r="1.4"/><circle cx="231" cy="148" r="1.6"/><circle cx="294" cy="194" r="1.2"/><circle cx="112" cy="174" r="1.4"/></g>
  <path fill="none" stroke="#e8b981" stroke-opacity=".25" stroke-width="1.4" stroke-dasharray="3 6" d="M83 112q97 50 194 0"/>
  <path fill="none" stroke="#76574e" stroke-width="5" stroke-linecap="round" d="M34 28Q111 48 180 38t146-14"/>
  <path fill="none" stroke="#57836b" stroke-width="2" stroke-linecap="round" d="M46 30l-14 10m26-8L36 21m38 15L56 47m34-9L74 28m190 5 17 7m-6-8 17-11m-2 8 21 5m-6-7 20-11"/>
  <g fill="#d88569"><circle cx="68" cy="34" r="3"/><circle cx="76" cy="37" r="3"/><circle cx="294" cy="29" r="3.5"/><circle cx="302" cy="28" r="2.5"/></g>
  <circle cx="180" cy="39" r="6" fill="#eeb873"/>
  <ellipse cx="163" cy="325" rx="87" ry="10" fill="#182636" opacity=".55"/>
  <g class="stiefel-boot">
    <ellipse cx="180" cy="240" rx="47" ry="15" fill="#ffe6bb"/><ellipse cx="180" cy="237" rx="39" ry="10" fill="#64333d"/>
    <path d="M140 242v26q-1 9-16 10c-32 1-47 15-44 34q2 15 35 15h73q35 0 35-27v-58Z" fill="url(#sf-boot)" stroke="#692b41" stroke-width="2"/>
    <path d="M84 314q7 13 34 13h68q35 0 38-25" fill="none" stroke="#702e40" stroke-width="5" stroke-linecap="round"/>
    <path d="M88 304q4-18 36-19 25-2 25-16m65-18v45q0 20-28 23h-44" fill="none" stroke="#f3a18a" stroke-opacity=".77" stroke-width="1.6" stroke-dasharray="2 4"/>
    <path d="M135 238q45 13 90 0l-2 15q-3 9-10 7-7 4-14 1-8 5-19 2-8 4-18-1-10 2-14-3-12 1-13-8Z" fill="url(#sf-fur)"/>
    <path d="M137 239q42 14 86 0" stroke="#fff5dd" stroke-width="2" fill="none"/>
    <g class="stiefel-pile"></g>
    <path d="M219 252q12-1 13 15" fill="none" stroke="#f0c184" stroke-width="2"/>
    <g transform="translate(223 262) rotate(12)"><path d="M0 8l8-8h57v26H8l-8-8z" fill="#f5d6a5" stroke="#b98662"/><circle cx="7" cy="13" r="2" fill="#a36056"/><text x="12" y="17" fill="#633a35" font-family="Georgia, serif" font-size="9.8">Von: Nikolaus</text></g>
    <path d="M169 288l3 6 6 1-4 5 1 6-6-3-5 3 1-6-5-5 6-1z" fill="#f4c07c"/>
  </g>
  <g class="stiefel-spark" fill="#ffe2a1"><path d="M121 190l3 7 7 3-7 2-3 8-3-8-7-2 7-3zM233 206l2 5 6 2-6 2-2 6-2-6-6-2 6-2zM213 174l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM146 172l1 4 5 1-5 1-1 5-2-5-4-1 4-1z"/></g>
  <g class="stiefel-arm"><path d="M0 0v81" fill="none" stroke="#e3ae79" stroke-width="2" stroke-linecap="round"/><path d="M0 9v35" stroke="#fff0b0" stroke-opacity=".6" stroke-dasharray="2 5"/><path d="M-7 81q-4 4 0 8h14q4-4 0-8z" fill="#b74051" stroke="#ffe2b4" stroke-width="1.5"/></g>
  <g class="stiefel-treat"></g>
</svg>`;
