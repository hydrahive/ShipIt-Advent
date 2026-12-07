// Eigene Vektorillustrationen; identische Darstellung ohne System-Emojis oder Bilddateien.
export const motifs = [
  { name: 'Stiefel', art: `
    <path fill="#ac283e" d="M29 22h23v30c0 11-7 15-17 15H20a8 8 0 0 1-1-16l10-2z"/>
    <path fill="#f7d8a1" d="M28 52c10 2 12 9 10 15H20a8 8 0 0 1-1-16z"/>
    <rect x="25" y="16" width="31" height="12" rx="4" fill="#fff7de"/>
    <path d="M34 33v11m8-11v8" stroke="#e88371" stroke-width="2"/>` },
  { name: 'Mütze', art: `
    <path fill="#b63043" d="M17 53c7-21 10-38 25-38 12 0 20 9 23 23l-9 5-10-12-3 22z"/>
    <path d="M25 47c2-9 6-20 11-23" fill="none" stroke="#e88371" stroke-width="3"/>
    <rect x="12" y="49" width="43" height="12" rx="5" fill="#fff7de"/>
    <circle cx="63" cy="42" r="8" fill="#fff7de"/>` },
  { name: 'Rentier', art: `
    <path d="M32 37 22 22l-1-9m4 15-10-4m33 13 10-15 1-9m-4 15 10-4" fill="none" stroke="#7c4634" stroke-width="4" stroke-linecap="round"/>
    <path fill="#aa6743" d="M29 40 14 33q-3 13 15 16m22-9 15-7q3 13-15 16"/>
    <path fill="#b87949" d="M40 31c15 0 18 12 15 24-2 8-7 12-15 12s-13-4-15-12c-3-12 0-24 15-24z"/>
    <ellipse cx="40" cy="57" rx="11" ry="8" fill="#eed1a3"/>
    <path d="M33 46h.1m13.9 0h.1" stroke="#4b2b21" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="40" cy="55" rx="5" ry="4" fill="#a42b42"/>` },
  { name: 'Glocke', art: `
    <path d="M40 20c-10-3-15-10-10-10 5 0 9 6 10 10 1-4 5-10 10-10 5 0 0 7-10 10z" fill="#ad3341"/>
    <circle cx="40" cy="61" r="7" fill="#a45e22"/>
    <path fill="#dfa542" d="M40 19c-10 0-15 7-16 19-1 8-4 13-9 18 7 6 43 6 50 0-5-5-8-10-9-18-1-12-6-19-16-19z"/>
    <path d="M34 28c-6 4-4 13-7 18m-5 8q18 5 36 0" fill="none" stroke="#fff0ad" stroke-width="3" stroke-linecap="round"/>` },
  { name: 'Mandarine', art: `
    <path fill="#df702c" d="M40 30c13-7 27 1 27 14 0 14-13 22-27 22S13 58 13 44c0-13 14-21 27-14z"/>
    <path fill="#527348" d="M38 31c-5-14 3-20 19-16-2 10-9 17-19 16z"/>
    <path d="M36 22l3 9m2-4 9-7" fill="none" stroke="#67523a" stroke-width="2" stroke-linecap="round"/>
    <path d="M23 45q0-7 6-9m25 15h.1m-4 5h.1m7-1h.1" fill="none" stroke="#ffc17a" stroke-width="3" stroke-linecap="round"/>` },
  { name: 'Lebkuchen', art: `
    <path fill="#a75c36" d="M40 67c-7-8-26-18-26-33 0-14 17-21 26-9 9-12 26-5 26 9 0 15-19 25-26 33z"/>
    <path d="M40 59c-8-8-20-15-20-25 0-9 11-14 20-2 9-12 20-7 20 2 0 10-12 17-20 25z" fill="none" stroke="#ffe2b7" stroke-width="2.5" stroke-dasharray="1 5" stroke-linecap="round"/>
    <path d="m40 36 2.4 4.8 5.3.8-3.8 3.8.9 5.3-4.8-2.5-4.8 2.5.9-5.3-3.8-3.8 5.3-.8z" fill="#fff2cd"/>` },
  { name: 'Nikolausstab', art: `
    <path d="M26 69V27a17 17 0 1 1 17 17 9 9 0 1 1 9-9" fill="none" stroke="#975827" stroke-width="9" stroke-linecap="round"/>
    <path d="M26 68V27a17 17 0 1 1 17 17 9 9 0 1 1 9-9" fill="none" stroke="#e4b54f" stroke-width="5" stroke-linecap="round"/>
    <path d="M22 48h8m-8 12h8" stroke="#fff0b0" stroke-width="3" stroke-linecap="round"/>` },
  { name: 'Sack', art: `
    <path fill="#a96b4a" d="m31 29-8-13q5-6 17-1 12-5 17 1l-8 13c6 8 17 13 17 26 0 11-13 12-26 12s-26-1-26-12c0-13 11-18 17-26z"/>
    <path d="M30 29q10 3 20 0l6 10m-9-8-4 11" fill="none" stroke="#f3c976" stroke-width="3" stroke-linecap="round"/>
    <path d="m40 43 2.6 5.4 6 .8-4.3 4.2 1 6-5.3-2.9-5.3 2.9 1-6-4.3-4.2 6-.8z" fill="#f4d38b"/>` },
] as const;

export const motifSvg = (art: string) => `<svg viewBox="0 0 80 80" aria-hidden="true" focusable="false">${art}</svg>`;
