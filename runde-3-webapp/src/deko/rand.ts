import { on } from '../core/events';

type Pose = 'winkt' | 'backt' | 'zeigt';
export function elfRand(el: HTMLElement, pose: Pose) {
  const bild = new Image();
  bild.className = 'elf-rand';
  bild.alt = '';
  bild.setAttribute('aria-hidden','true');
  bild.src = `./bilder/figuren/elf-${pose}.webp`;
  el.append(bild);
  return bild;
}

const motive = ['stern','herz','pfeil','flocke','mehl','kakao'];
function schmuecke() {
  for (const seite of document.querySelectorAll<HTMLElement>('.buch-bogen > .buch-papier')) {
    if (seite.querySelector(':scope > .elf-rand')) continue;
    const hash = seite.dataset.hash ?? '';
    elfRand(seite, hash.endsWith('/timer') ? 'zeigt' : hash.includes('/rezept/') ? 'backt' : 'winkt');
    const start = Math.floor(Math.random()*motive.length);
    for (let i=0; i<(Math.random()<.5 ? 1 : 2); i++) {
      const spur = document.createElement('i');
      spur.className = `kritzel-${motive[(start+i)%motive.length]} rand-${i}`;
      spur.setAttribute('aria-hidden','true');
      seite.append(spur);
    }
  }
}

export function randEinrichten() {
  // Auch neue Bögen durch Medienwechsel und Wischen vor dem ersten Bild schmücken.
  const beobachter = new MutationObserver(schmuecke);
  on('route', () => {
    const buehne = document.querySelector('.buch-buehne');
    if (buehne) beobachter.observe(buehne,{childList:true});
    schmuecke();
  });
}
