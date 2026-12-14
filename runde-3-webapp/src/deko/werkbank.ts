// Die Werkzeuge liegen hinter dem Buch, nie über den Bedienelementen.
export function werkbank() {
  const tisch = document.createElement('div');
  tisch.className = 'werkbank';
  tisch.setAttribute('aria-hidden','true');
  tisch.innerHTML = `<svg viewBox="0 0 240 800" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <g id="nadel">
        <path stroke="#162e19" stroke-width="5" d="M0 0Q35 8 85 1"/>
        <path stroke="#73a456" stroke-width="3" d="M2 0L23 -14M9 2L32 17M20 1L41 -14M27 3L52 16M38 3L61 -11M45 3L70 15M58 2L79 -8M65 3L91 9M73 1L99 0"/>
        <path stroke="var(--gruen)" stroke-width="4" d="M10 0L30 -17M17 3L41 22M27 1L51 -15M36 3L60 17M49 3L73 -11M53 3L78 15M72 2L96 -6"/>
      </g>
      <g id="zweig">
        <path stroke="var(--gold)" stroke-width="4" d="M-10 110Q36 69 130 25"/>
        <use href="#nadel" transform="translate(0 100) rotate(-68)"/>
        <use href="#nadel" transform="translate(12 89) rotate(13)"/>
        <use href="#nadel" transform="translate(44 71) rotate(-60)"/>
        <use href="#nadel" transform="translate(54 65) rotate(4)"/>
        <use href="#nadel" transform="translate(86 45) rotate(-35)"/>
        <g fill="var(--rot)" stroke="var(--rot-dunkel)" stroke-width="2">
          <circle cx="39" cy="61" r="10"/><circle cx="55" cy="71" r="9"/><circle cx="34" cy="81" r="10"/>
        </g>
        <path stroke="var(--weiss)" stroke-width="3" d="M35 57l2 -1M50 68l2 -2M29 78l2 -2"/>
      </g>
      <path id="stange" d="M0 145V30C0 -10 55 -10 55 30"/>
      <path id="ausstecher" d="M0 -43L13 -14L45 -12L21 10L28 42L0 25L-29 41L-21 9L-45 -13L-13 -15Z"/>
    </defs>
    <use href="#zweig" transform="translate(-18 75) rotate(-4)"/>
    <g transform="translate(28 325) rotate(22)">
      <use href="#stange" stroke="var(--rot-dunkel)" stroke-width="25"/>
      <use href="#stange" stroke="var(--weiss)" stroke-width="22"/>
      <use href="#stange" stroke="var(--rot)" stroke-width="22" stroke-dasharray="1 29"/>
      <use href="#stange" stroke="white" stroke-width="3" opacity=".55" x="-5"/>
    </g>
    <g transform="translate(71 645) rotate(-19)">
      <use href="#ausstecher" stroke="var(--schwarz)" stroke-width="8" y="4"/>
      <use href="#ausstecher" stroke="var(--gold)" stroke-width="6"/>
      <use href="#ausstecher" stroke="var(--weiss)" stroke-width="2" y="-2"/>
    </g>
    <use href="#zweig" transform="translate(-20 695) rotate(5)"/>
  </svg>`;
  const rechts = tisch.firstElementChild!.cloneNode(false) as SVGElement;
  rechts.innerHTML = '<use href="#zweig" transform="translate(-38 425) rotate(-20)"/><use href="#ausstecher" transform="translate(68 135) rotate(10)" stroke="var(--gold)" stroke-width="5"/>';
  tisch.append(rechts);
  document.body.prepend(tisch);
}
