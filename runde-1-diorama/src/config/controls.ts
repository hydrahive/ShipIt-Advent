// Tastenbelegung (wird im Pausemenü angezeigt). KeyboardEvent.code-Werte.
export const CONTROLS = {
  forward: ['KeyW', 'ArrowUp'],
  back: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  run: ['ShiftLeft', 'ShiftRight'],
  jump: ['Space'],            // im Schlitten: steigen
  descend: ['ControlLeft', 'ControlRight', 'KeyC'], // im Schlitten: sinken (C als Ausweich, da Strg+W Tab schließt)
  interact: ['KeyE'],
  snowball: ['KeyF'],
  quake: ['KeyQ'],
  view: ['KeyV'],
  music: ['KeyM'],
  pause: ['Escape', 'KeyP'],
} as const;

export type Action = keyof typeof CONTROLS;

export const CONTROLS_HELP: { keys: string; action: string }[] = [
  { keys: 'W A S D', action: 'Laufen' },
  { keys: 'Shift', action: 'Rennen' },
  { keys: 'Leertaste', action: 'Springen · im Schlitten: steigen' },
  { keys: 'Strg / C', action: 'Im Schlitten: sinken' },
  { keys: 'Maus', action: 'Umschauen · im Schlitten: lenken und steigen/sinken' },
  { keys: 'W / S', action: 'Im Schlitten: abheben / Tempo regeln · tief und langsam landen' },
  { keys: 'E', action: 'Interagieren (Tür, Reden, Schlitten …)' },
  { keys: 'F', action: 'Schneeball werfen' },
  { keys: 'Q', action: 'Schütteln von innen' },
  { keys: 'V', action: 'Ego-/Verfolgerperspektive' },
  { keys: 'M', action: 'Musik an/aus' },
  { keys: 'Esc / P', action: 'Pause' },
];
