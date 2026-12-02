// Modul-Vertrag (ARCHITEKTUR §4). Änderungen nur durch den Lead.
import type * as THREE from 'three';
import type { FeatureName } from '../config/features';
import type * as Layout from '../config/layout';

export type GameState = 'boot' | 'desk' | 'flyin' | 'village' | 'interior' | 'sleigh' | 'pause' | 'flyout' | 'finale';
export type Quality = 'low' | 'medium' | 'high';

export interface System { update(dt: number, t: number): void; dispose?(): void; }

// ---------- Events ----------
export interface EventMap {
  'state:change': { from: GameState; to: GameState };
  'shake': { strength: number; source: 'button' | 'drag' | 'quake' };
  'quality:change': { level: Quality };
  'interact': { id: string };
  'dialog:open': { npcId: string };
  'dialog:close': { npcId: string };
  'quest:update': { questId: string; progress: number; goal: number; done: boolean };
  'present:delivered': { targetId: string; count: number; total: number };
  'star:collected': { id: string; count: number; total: number };
  'snowball:hit': { targetId: string | null; position: THREE.Vector3 };
  'sleigh:enter': Record<string, never>;
  'sleigh:exit': Record<string, never>;
  'door:enter': { houseId: string };
  'door:exit': { houseId: string };
  'finale:start': Record<string, never>;
  'music:toggle': { muted: boolean };
  'location:change': { location: 'desk' | 'village' | 'bakery' | 'livingroom' | 'workshop' | 'chapel' | 'sleigh' };
}
export type EventName = keyof EventMap;
export interface Events {
  on<K extends EventName>(name: K, fn: (payload: EventMap[K]) => void): () => void;
  emit<K extends EventName>(name: K, payload: EventMap[K]): void;
}

// ---------- Zustand ----------
export interface StateMachine {
  readonly current: GameState;
  readonly previous: GameState;
  go(next: GameState): boolean;           // false = Übergang nicht erlaubt
  dialog: string | null;                  // aktive NPC-ID oder null
  data: GameData;
}
export interface GameData {
  presents: number; presentsTotal: number;
  stars: number; starsTotal: number;
  carrying: string | null;                // z. B. 'present', 'carrot', 'cinnamon'
  flags: Record<string, boolean | number | string>; // Quest-Flags, Lichter an, …
  view: 'third' | 'first';
  currentHouse: string | null;
}

// ---------- Eingabe ----------
export interface Input {
  down(action: import('../config/controls').Action): boolean;     // gedrückt gehalten
  pressed(action: import('../config/controls').Action): boolean;  // in diesem Frame neu gedrückt
  mouseDelta(): { x: number; y: number };   // seit letztem Frame (Pointer Lock)
  pointer: { x: number; y: number };        // −1..1 normalisiert (Parallax)
  lock(): void; unlock(): void; readonly locked: boolean;
  endFrame(): void;
}

// ---------- Kollision ----------
export interface ColliderSpec { type: 'box'; min: [number, number, number]; max: [number, number, number] }
export type ColliderSpecAny = ColliderSpec | { type: 'cylinder'; x: number; z: number; r: number; yMin: number; yMax: number };
export interface Collision {
  add(spec: ColliderSpecAny, group?: string): void;
  clear(group: string): void;
  groundHeight(x: number, z: number): number;
  resolve(pos: THREE.Vector3, radius: number, height: number): THREE.Vector3; // schiebt aus Collidern heraus, gibt pos zurück
  setGroundFn(fn: (x: number, z: number) => number): void;
}

// ---------- Interaktion ----------
export interface Interactable {
  id: string;
  position: THREE.Vector3 | (() => THREE.Vector3);
  radius: number;
  label: string | (() => string);   // z. B. 'Tür öffnen'
  enabled?: () => boolean;
  onInteract: () => void;
}
export interface Interact {
  register(i: Interactable): () => void;
  nearest(): Interactable | null;
  trigger(): boolean;  // löst nearest() aus
}

// ---------- Audio ----------
export type SfxName = 'bell' | 'chime' | 'glass' | 'step' | 'step_snow' | 'door' | 'sleighbells' | 'whoosh' | 'pop'
  | 'snowball_throw' | 'snowball_hit' | 'laugh' | 'present' | 'star' | 'fire' | 'click' | 'firework' | 'heart';
export type MusicTrack = 'desk' | 'village' | 'bakery' | 'livingroom' | 'workshop' | 'chapel' | 'sleigh' | 'finale' | 'gramophone';
export interface Audio {
  unlock(): Promise<void>;                 // nach erstem Nutzerklick
  sfx(name: SfxName, opts?: { volume?: number; pitch?: number; at?: THREE.Vector3 }): void;
  music(track: MusicTrack): void;
  ambience(name: 'fire' | 'wind' | 'village' | 'none', gain?: number): void;
  setWind(intensity: number): void;        // 0..1, Schlittentempo
  setLowpass(amount: number): void;        // 0 = offen, 1 = dumpf („durch Glas“)
  setMuted(m: boolean): void;
  readonly muted: boolean;
}

// ---------- HUD ----------
export interface QuestView { id: string; title: string; progress?: string; done: boolean }
export interface Hud {
  setPrompt(text: string | null): void;
  toast(text: string, ms?: number): void;
  setCounters(c: { presents: number; presentsTotal: number; stars: number; starsTotal: number }): void;
  setQuests(q: QuestView[]): void;
  bubble(npcId: string, speaker: string, lines: string[], anchor: () => THREE.Vector3): void; // Sprechblase
  closeBubble(): void;
  fade(toBlack: boolean, ms?: number): Promise<void>;
  flash(color?: string, ms?: number): void;          // Lichtblitz beim Glas-Durchflug
  show(mode: 'desk' | 'game' | 'pause' | 'none'): void;
}

// ---------- Bauteile vom World-Builder ----------
export type CabinTarget = 'fire' | 'window' | 'candle' | 'lamp' | 'globe' | 'cocoa';

/** Anker in lokalen Hütten-Metern (wie globeCenter im Schreibtischbau). */
export interface CabinApi {
  root: THREE.Object3D;
  anchors: Record<'globeCenter' | 'fireplace' | 'window' | 'candle' | 'lamp' | 'globe', THREE.Vector3> & Partial<Record<'cocoa', THREE.Vector3>>;
  interactables: THREE.Object3D[];
  controls: {
    setFire(on: boolean): void;
    setCandle(on: boolean): void;
    setLamp(on: boolean): void;
    fireLevel(): number;
    marshmallow?: { tap(): boolean; status(): { floating: number; sinking: boolean; sunk: number } };
  };
}

export interface Built {
  root: THREE.Object3D;
  colliders?: ColliderSpecAny[];
  anchors?: Record<string, THREE.Vector3>;  // z. B. 'door', 'inside', 'chimney', 'npc:baker'
  update?(dt: number, t: number): void;
}

// ---------- Kontext ----------
export interface Ctx {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  deskRoot: THREE.Group;      // scale = DESK_SCALE
  villageRoot: THREE.Group;   // Außenwelt
  interiorsRoot: THREE.Group; // Innenräume (y = INTERIOR_Y)
  state: StateMachine;
  events: Events;
  input: Input;
  quality: { level: Quality; set(l: Quality): void };
  features: Record<FeatureName, boolean>;
  collision: Collision;
  interact: Interact;
  audio: Audio;
  hud: Hud;
  layout: typeof Layout;
  player: { position: THREE.Vector3; yaw: number; object: THREE.Object3D | null }; // vom Gameplay gepflegt
  debug: boolean;
}
