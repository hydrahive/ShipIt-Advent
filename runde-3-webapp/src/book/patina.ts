// Reproduzierbare Gebrauchsspuren: ein zurückgeblättertes Blatt behält seine Flecken.
export function patina(blatt: HTMLElement, nummer: number) {
  let seed = nummer + 127;
  function zufall() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const rand: string[] = [];
  for (let kante = 0; kante < 4; kante++) {
    const riss = 4 + Math.floor(zufall()*31);
    for (let i=0; i<40; i++) {
      const entlang = `${i*2.5}%`;
      const zurueck = `${100-i*2.5}%`;
      const tiefe = i === riss ? '7px' : `${(zufall()*2.4).toFixed(1)}px`;
      const innen = `calc(100% - ${tiefe})`;
      rand.push([`${entlang} ${tiefe}`,`${innen} ${entlang}`,`${zurueck} ${innen}`,`${tiefe} ${zurueck}`][kante]);
    }
  }
  blatt.style.clipPath = `polygon(${rand.join(',')})`;
  const arten = ['kakao','fett','mehl','wasser','teig'];
  const anzahl = 1 + Math.floor(zufall()*3);
  for (let i=0;i<anzahl;i++) {
    const fleck = document.createElement('i');
    fleck.className = `buch-fleck spur-${arten[(nummer+i*2)%arten.length]}`;
    fleck.setAttribute('aria-hidden','true');
    fleck.style.top = `${5 + (i+zufall())*76/anzahl}%`;
    fleck.style.setProperty((nummer+i)%2 ? 'right' : 'left', `${-8+zufall()*10}%`);
    fleck.style.rotate = `${zufall()*90-45}deg`;
    blatt.append(fleck);
  }
}
