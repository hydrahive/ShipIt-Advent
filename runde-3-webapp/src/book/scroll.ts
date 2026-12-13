/** Die Suche hat ihre eigene Scrollfläche, die übrigen Seiten nutzen das Papier. */
export function scrollHinweis(papier: HTMLElement, blatt: HTMLElement) {
  const flaeche = papier.querySelector<HTMLElement>(':scope > .rezeptsuche') ?? papier;
  const mehr = document.createElement('button');
  mehr.className = 'buch-mehr';
  mehr.textContent = 'Scrollen ↓';
  mehr.hidden = true;
  mehr.setAttribute('aria-label', `${blatt.getAttribute('aria-label')} weiter nach unten scrollen`);
  mehr.onclick = () => {
    flaeche.scrollBy({top: Math.max(50, flaeche.clientHeight * .74)});
    messen();
  };
  blatt.append(mehr);
  function messen() {
    const weiter = flaeche.scrollHeight - flaeche.clientHeight - flaeche.scrollTop > 2;
    if (mehr.hidden === weiter) mehr.hidden = !weiter;
    flaeche.classList.toggle('buch-fade', weiter);
  }
  const groesse = new ResizeObserver(messen);
  groesse.observe(flaeche);
  for (const kind of flaeche.children) groesse.observe(kind);
  const inhalt = new MutationObserver(messen);
  inhalt.observe(flaeche, { childList:true, subtree:true, attributes:true, attributeFilter:['hidden','open'] });
  flaeche.addEventListener('scroll', messen, { passive:true });
  flaeche.addEventListener('load', messen, true);
  return () => {
    groesse.disconnect();
    inhalt.disconnect();
    flaeche.removeEventListener('scroll', messen);
    flaeche.removeEventListener('load', messen, true);
  };
}
