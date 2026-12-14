const werke = [
  'Corelli · Pastorale (1714)',
  'Händel · Pifa (1741)',
  'Praetorius · Es ist ein Ros entsprungen (1609)',
  'Bach · Sinfonia, Weihnachtsoratorium II (1734)',
];
const wechsel = 3;
const pegel = .24;

// Zwei wiederverwendbare Abspieler. Die nächste Datei erst kurz vor Ende anfordern.
export function klassik(feld: HTMLElement, titel: HTMLElement, fehler: () => void) {
  const stapel: number[] = [];
  let letzter = -1;
  function ziehen() {
    if (!stapel.length) {
      stapel.push(...werke.map((_,i)=>i));
      for (let i=stapel.length-1;i>0;i--) {
        const j = Math.floor(Math.random()*(i+1));
        [stapel[i],stapel[j]] = [stapel[j],stapel[i]];
      }
      if (stapel.at(-1) === letzter) {
        const i = stapel.length-1;
        [stapel[0],stapel[i]] = [stapel[i],stapel[0]];
      }
    }
    letzter = stapel.pop()!;
    return letzter;
  }
  let spieler: HTMLAudioElement[] = [];
  let takt: number | undefined;
  let sitzung = 0;
  function aus() {
    sitzung++;
    clearInterval(takt);
    for (const a of spieler) {
      a.pause();
      a.removeAttribute('src');
      a.load();
      a.remove();
    }
    spieler = [];
    titel.textContent = '';
  }
  function an() {
    if (spieler.length) return;
    const nummer = ++sitzung;
    spieler = [new Audio(), new Audio()];
    feld.append(...spieler);
    let [jetzt, danach] = spieler;
    let mischen = false;
    const laden = (a: HTMLAudioElement) => {
      const nr = ziehen();
      a.dataset.werk = werke[nr];
      a.src = `./audio/klassik-${nr+1}.mp3`;
    };
    const spielen = (a: HTMLAudioElement) => {
      titel.textContent = `♪ ${a.dataset.werk} – KI-Arrangement`;
      void a.play().catch(() => {
        if (nummer !== sitzung) return;
        aus();
        fehler();
      });
    };
    laden(jetzt);
    jetzt.volume = pegel;
    spielen(jetzt);
    takt = window.setInterval(() => {
      const rest = jetzt.duration - jetzt.currentTime;
      if (!Number.isFinite(rest)) return;
      if (rest <= 12 && !danach.hasAttribute('src')) laden(danach);
      if (rest <= wechsel && !mischen) {
        mischen = true;
        danach.volume = 0;
        spielen(danach);
      }
      if (!mischen) return;
      const winkel = Math.max(0, Math.min(1, rest / wechsel)) * Math.PI / 2;
      jetzt.volume = pegel * Math.sin(winkel);
      danach.volume = pegel * Math.cos(winkel);
      if (jetzt.ended || rest <= 0) {
        jetzt.pause();
        jetzt.removeAttribute('src');
        jetzt.load();
        danach.volume = pegel;
        [jetzt, danach] = [danach, jetzt];
        mischen = false;
      }
    }, 40);
  }
  return {an, aus};
}
