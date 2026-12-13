export function auftritt(root: HTMLElement, weiter: () => void) {
  root.innerHTML = `<div class="egg-schnee" aria-hidden="true"></div><div class="egg-nikolaus"><strong>Ho ho ho!</strong><img alt="Nikolaus" src="./bilder/figuren/nikolaus.webp"></div>`;
  const schnee = root.firstElementChild!;
  for (let i=0; i<60; i++) {
    const flocke = document.createElement('i');
    flocke.textContent = '❄';
    flocke.style.cssText = `left:${Math.random()*100}%;animation-delay:-${Math.random()*3}s;font-size:${10+Math.random()*26}px`;
    schnee.append(flocke);
  }
  const stimme = new Audio("./audio/hohoho.mp3");
  void stimme.play().catch(() => { /* Sprechblase bleibt bei gesperrtem Ton. */ });
  const timer = setTimeout(weiter, 2600);
  return () => { clearTimeout(timer); stimme.pause(); };
}
