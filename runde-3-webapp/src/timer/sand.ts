// Kurvige Tuschelinien, gedrechselte Pfosten und ein Zweig am Deckel.
export const sanduhr = `<svg viewBox="0 0 84 100" aria-hidden="true" stroke="var(--schwarz)" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.3">
  <path fill="var(--gruen)" d="M11 15Q17 50 10 87L18 86Q14 50 19 15ZM65 15Q70 50 65 87H74Q68 50 73 15Z"/>
  <path fill="var(--weiss)" d="M21 16C19 40 39 44 39 50S18 63 21 86H63C66 65 45 55 45 50S65 37 63 16Z"/>
  <g fill="var(--gold)" stroke="none"><path class="sand-oben" d="M24 20H60Q60 34 42 49Q24 34 24 20"/>
    <path class="sand-unten"/><path class="sand-rieselt" stroke="var(--gold)" stroke-dasharray="1 4" d="M42 48V82"/></g>
  <path d="M26 23Q27 29 31 33M26 78Q26 73 29 70" fill="none" stroke="var(--weiss)" stroke-width="3"/>
  <path fill="var(--rot)" d="M9 10Q41 7 75 10L78 17Q45 20 7 17ZM9 85Q41 82 75 85L79 94Q44 97 5 94Z"/>
  <path d="M13 13L35 12M14 89L56 88" stroke="var(--weiss)" stroke-dasharray="4 5"/>
  <path fill="var(--gruen)" d="M56 12Q58 3 71 3L69 7L76 9Q67 17 56 12M55 12L37 5L43 4L44 1Q55 2 55 12" stroke-width="1.5"/>
  <circle cx="55" cy="11" r="5" fill="var(--rot)" stroke-width="1.5"/>
</svg>`;

export function fuellung(el: HTMLElement) {
  const oben = el.querySelector('.sand-oben')!;
  const unten = el.querySelector('.sand-unten')!;
  let vorher = -1;
  return (anteil: number) => {
    // Ähnliche Dreiecke: Fläche (Sandmenge) statt Höhe linear verändern.
    const rest = Math.round(Math.max(0, Math.min(1, anteil)) * 1000);
    if (vorher === rest) return;
    vorher = rest;
    const o = Math.sqrt(rest / 1000);
    const u = Math.sqrt(1 - rest / 1000);
    oben.setAttribute('transform', `translate(42 49) scale(${o}) translate(-42 -49)`);
    unten.setAttribute('d', `M${42-18*u} 83Q42 ${83-41*u} ${42+18*u} 83Z`);
  };
}
