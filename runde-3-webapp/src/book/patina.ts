// Zwei Ebenen: grobe Ausbrüche und kurze abstehende Fasern. Der Bund bleibt schmal.
export function patina(blatt: HTMLElement, nummer: number) {
  let seed = nummer + 127;
  function zufall() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const rand: string[] = [];
  const links = nummer % 2 === 1;
  for (let kante = 0; kante < 4; kante++) {
    const bund = kante === (links ? 1 : 3);
    const riss = 12 + Math.floor(zufall()*68);
    for (let i=0; i<100; i++) {
      const entlang = `${i}%`;
      const zurueck = `${100-i}%`;
      const ausbruch = Math.max(0, 1-Math.abs(i-riss)/4);
      const tiefe = i === riss && !bund ? '14px' :
        `${(bund ? zufall()*1.8 : 1+zufall()*4.6+ausbruch*5).toFixed(1)}px`;
      const innen = `calc(100% - ${tiefe})`;
      rand.push([`${entlang} ${tiefe}`,`${innen} ${entlang}`,`${zurueck} ${innen}`,`${tiefe} ${zurueck}`][kante]);
    }
  }
  blatt.style.clipPath = `polygon(${rand.join(',')})`;
  const arten = ['kakao','fett','mehl','wasser','teig'];
  for (let i=0;i<3;i++) {
    const fleck = document.createElement('i');
    fleck.className = `buch-fleck spur-${arten[(nummer+i*2)%arten.length]}`;
    fleck.setAttribute('aria-hidden','true');
    fleck.style.top = `${8 + i*29 + zufall()*12}%`;
    // Die feste Maske bleibt außerhalb des Textsatzes, nur der Abdruck dreht sich.
    const randzone = document.createElement('span');
    randzone.className = 'buch-randzone';
    randzone.style.setProperty((nummer+i)%2 ? 'right' : 'left', '0');
    fleck.style.setProperty((nummer+i)%2 ? 'right' : 'left', '-28px');
    fleck.style.rotate = `${zufall()*70-35}deg`;
    randzone.append(fleck);
    blatt.append(randzone);
  }
}
