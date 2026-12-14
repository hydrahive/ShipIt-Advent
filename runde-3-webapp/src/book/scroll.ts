/** Die Suche hat ihre eigene Scrollfläche, die übrigen Seiten nutzen das Papier. */
export function scrollHinweis(papier: HTMLElement, blatt: HTMLElement) {
  const flaeche = papier.querySelector<HTMLElement>(':scope > .rezeptsuche') ?? papier;
  const mehr = document.createElement('button');
  mehr.className = 'buch-mehr';
  const text = document.createElement('span');
  text.textContent = 'weiter unten';
  mehr.append(text);
  mehr.hidden = true;
  mehr.setAttribute('aria-label', `${blatt.getAttribute('aria-label')} weiter nach unten scrollen`);
  mehr.onclick = () => {
    flaeche.scrollBy({top: Math.max(50, flaeche.clientHeight * .74)});
    messen();
  };
  blatt.append(mehr);
  function messen() {
    const weiter = flaeche.scrollHeight - flaeche.clientHeight - flaeche.scrollTop > 2;
    mehr.hidden = !weiter;
    // Die letzte angeschnittene Zeile ganz ins nächste Scrollfenster verschieben.
    // Keine Änderung der Layout-Höhe: der Scrollbereich bleibt stabil.
    if (weiter) {
      const rand = flaeche.getBoundingClientRect().bottom;
      let abstand = 0;
      const zeilen = '.buch-inhalt a,.buch-inhalt h3,.rz-mengen p,.rz-start,.rz-ofen,.rz-plaketten span,.rz-regler,.rz-korb,.rz-werte p,.stempel,.zettel,.uhr-karte,.suchkarte';
      for (const zeile of flaeche.querySelectorAll(zeilen)) {
        const {top, bottom} = zeile.getBoundingClientRect();
        if (top < rand && bottom > rand - 5 && rand - top < flaeche.clientHeight / 3) {
          abstand = Math.max(abstand, rand - top);
        }
      }
      // Nicht den gesamten Schritt wegmaskieren, sondern nur die letzte
      // unvollständige Textzeile. Ein Schritt kann höher als das Fenster sein.
      for (const schritt of flaeche.querySelectorAll('.rz-schritt')) {
        const box = schritt.getBoundingClientRect();
        if (box.top >= rand || box.bottom <= rand) continue;
        const range = document.createRange();
        range.selectNodeContents(schritt);
        for (const zeile of range.getClientRects()) {
          if (zeile.top < rand && zeile.bottom > rand && zeile.height <= 36)
            abstand = Math.max(abstand, rand - zeile.top);
        }
      }
      flaeche.style.setProperty('--buch-rest', `${Math.ceil(abstand)}px`);
    }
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
