// Vier Kabelbögen, identische Parabel für die Schneeauflage.
export function kabel(x: number) {
  const u = (4*x)%1;
  return 3+20*u*(1-u);
}
export function lichter(kette: HTMLElement) {
  const klein = matchMedia('(max-width:720px)');
  const farben = ['#ff4521','#ffc04d','#32e99d','#ffbf62','#fa2445'];
  function aufhaengen() {
    const n = klein.matches ? 10 : 20;
    kette.replaceChildren();
    for (let j=0;j<n;j++) {
      const licht = document.createElement('button');
      licht.setAttribute('aria-label',`Licht ${j+1} aufblitzen lassen`);
      licht.style.setProperty('--hang',`${kabel((j+.5)/n)}px`);
      licht.style.setProperty('--farbe',farben[j%5]);
      licht.style.setProperty('--wechsel',farben[(j+1)%5]);
      licht.style.setProperty('--phase',`${-j*1.73}s`);
      licht.innerHTML = `<span class="fassung"><i class="glas"><svg aria-hidden="true" viewBox="0 0 16 21">
        <path d="M6 1L4 13M10 1L12 13" stroke="#593016"/>
        <path d="M4 13L6 10L8 14L10 10L12 13" stroke="#ffffdf" fill="none" stroke-width="1.3"/>
      </svg><i class="glas wechsel" aria-hidden="true"></i></i></span>`;
      licht.onclick = () => {
        if (!document.documentElement.hasAttribute('data-ruhe'))
          licht.animate([{filter:'brightness(2)'},{filter:'none'}],{duration:600});
      };
      kette.append(licht);
    }
  }
  klein.addEventListener('change',aufhaengen);
  aufhaengen();
}
