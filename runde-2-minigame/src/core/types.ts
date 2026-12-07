// Vertrag Runde 2 (Lead-Datei). Änderungen nur durch den Lead, siehe docs/ARCHITEKTUR.md.
import type * as THREE from 'three';

export type Quality = 'low' | 'medium' | 'high';
export type GameId = 'puzzle' | 'memory' | 'simon' | 'catch' | 'boots';
export type AppState = 'intro' | 'room' | 'opening' | 'game' | 'closing';

// ---------- Ereignisse ----------
export interface EventMap {
  'state:change': { from: AppState; to: AppState };
  'quality:change': { level: Quality };
  'present:hover': { id: GameId | null };
  'present:open': { id: GameId };          // Klick/Tap auf Päckchen (vor Übergang)
  'present:opened': { id: GameId };        // Panel ist voll sichtbar
  'present:close': { id: GameId };         // Schließen angefordert
  'present:closed': { id: GameId };        // wieder im Raum
  'game:win': { id: GameId; result: GameResult };
  'room:tap': { id: string };              // Leben im Raum, id = '<ziel>[:<detail>]', siehe ARCHITEKTUR.md „Raum-IDs“
  'music:toggle': { muted: boolean };
  'finale:start': Record<string, never>;
}
export type EventName = keyof EventMap;
export interface Events {
  on<K extends EventName>(name: K, fn: (payload: EventMap[K]) => void): () => void;
  emit<K extends EventName>(name: K, payload: EventMap[K]): void;
}

// ---------- Audio (Engine aus R1 kopiert, Namen für R2) ----------
export type SfxName = 'bell' | 'chime' | 'glass' | 'step' | 'step_snow' | 'door' | 'sleighbells' | 'whoosh' | 'pop'
  | 'snowball_throw' | 'snowball_hit' | 'laugh' | 'present' | 'star' | 'fire' | 'click' | 'firework' | 'heart';
export type MusicTrack = 'desk' | 'village' | 'bakery' | 'livingroom' | 'workshop' | 'chapel' | 'sleigh' | 'finale' | 'gramophone';
export interface Audio {
  unlock(): Promise<void>;
  sfx(name: SfxName, opts?: { volume?: number; pitch?: number; at?: THREE.Vector3 }): void;
  music(track: MusicTrack): void;
  ambience(name: 'fire' | 'wind' | 'village' | 'none', gain?: number): void;
  setWind(intensity: number): void;
  setLowpass(amount: number): void;        // 1 = gedämpft (Spiel-Panel offen, A3)
  setMuted(m: boolean): void;
  readonly muted: boolean;
}

// ---------- Klickziele (Raycast, L5: Päckchen vor Raum) ----------
export interface Pickable {
  id: string;
  object: THREE.Object3D;                  // Treffer auf object oder Kinder
  priority: number;                        // Päckchen 10, Raum 0
  enabled?(): boolean;
  hover?(on: boolean): void;               // Maus-Hover bzw. Touch-Druck (T7)
  tap(point: THREE.Vector3): void;
}
export interface Picker { register(p: Pickable): () => void; enabled: boolean }

// ---------- Kamera (fester Standpunkt + Parallax, Fahrt zum Päckchen) ----------
export interface CameraPose { position: THREE.Vector3; target: THREE.Vector3; fov?: number }
export interface CameraRig {
  readonly home: CameraPose;
  setHome(pose: CameraPose): void;                      // z. B. Hochkant ↔ Quer (nur wirksam im Raum)
  focus(pose: CameraPose, ms: number): Promise<void>;   // Parallax aus
  release(ms: number): Promise<void>;                   // zurück zu home, Parallax an
}

// ---------- Päckchen (World liefert, Transition benutzt) ----------
export interface PresentHandle {
  id: GameId;
  root: THREE.Object3D;                    // ganzes Päckchen
  lid: THREE.Object3D;                     // Deckel (Pivot an Hinterkante)
  bow: THREE.Object3D;                     // Schleife (springt auf)
  size: THREE.Vector3;                     // Außenmaß in Metern
  topCenter(): THREE.Vector3;              // Weltposition Mitte Deckeloberseite
  setGlow(v: number): void;                // 0..1 Hover-/Touch-Glühen (S4)
  setStar(on: boolean): void;              // goldener Stern (G6)
}

/** Baumkerze (Vertrag aus world/tree.ts): L1 „anpusten“ nutzt setLit, Simon (G3) nutzt flash der Kerzen 0–3. */
export interface CandleHandle {
  object: THREE.Object3D;
  readonly lit: boolean;
  setLit(on: boolean): void;
  flash?(ms: number): void;
}

export interface World {
  presents: PresentHandle[];
  candles: CandleHandle[];                 // feste Reihenfolge, 0–3 gut sichtbar (Simon)
  update(dt: number, t: number): void;
}

// ---------- Spiele ----------
export interface GameResult { moves?: number; ms?: number; score?: number }
export interface GameApi {
  audio: Audio;
  win(result: GameResult): void;           // einmal pro Lösung
  best(): GameResult | null;               // aus localStorage
  close(): void;                           // Spiel bittet um Schließen
  candle?(index: number, ms: number): void; // Baumkerze 0–3 kurz aufleuchten lassen (Simon, G3)
}
export interface GameInstance { destroy(): void; resize?(w: number, h: number): void }
export interface GameDef {
  id: GameId;
  title: string;                           // z. B. „Nikolaus-Schiebepuzzle“
  hint: string;                            // ein Satz Anleitung (G8)
  mount(el: HTMLElement, api: GameApi): GameInstance;
}

// ---------- Gemeinsamer Kontext ----------
export interface Ctx {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  canvas: HTMLCanvasElement;
  events: Events;
  quality: { readonly level: Quality; set(q: Quality): void };
  audio: Audio;
  picker: Picker;
  rig: CameraRig;
  state: { readonly current: AppState; go(next: AppState): void };
  onFrame(fn: (dt: number, t: number) => void): () => void;
  /** Optionaler Post-FX-Renderer (fx/post.ts); null = renderer.render */
  setRenderPass(fn: ((dt: number) => void) | null): void;
}
