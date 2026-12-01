import { studyEnvironment } from '../world/studyEnvironment';
import { AgXToneMapping, SRGBColorSpace, Color, DirectionalLight, Group, HemisphereLight, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { createAudio } from '../audio';
import { applyFeatureOverrides, FEATURES } from '../config/features';
import * as layout from '../config/layout';
import { createFx } from '../fx';
import { createDesk } from '../gameplay/desk';
import { createHouses } from '../gameplay/houses';
import { createPlayer } from '../gameplay/player';
import { createSleigh } from '../gameplay/sleigh';
import { createPresents } from '../gameplay/presents';
import { createNpcs } from '../npc';
import { createHud } from '../ui/hud';
import { buildDesk, buildGlobe, buildInteriors, buildVillage } from '../world';
import { createCollision } from './collision';
import { createDebug } from './debug';
import { createEvents } from './events';
import { createInput } from './input';
import { createInteract } from './interact';
import { createQuality } from './quality';
import { createState } from './state';
import type { Ctx, GameState, MusicTrack } from './types';

const playing = (state: GameState) => state === 'village' || state === 'interior' || state === 'sleigh' || state === 'finale';

export function createApp(parent: HTMLElement) {
  applyFeatureOverrides();
  const events = createEvents(), state = createState(events);
  const renderer = new WebGLRenderer({ antialias: true });
  renderer.toneMapping = AgXToneMapping;
  renderer.toneMappingExposure = .92;
  renderer.outputColorSpace = SRGBColorSpace;
  parent.append(renderer.domElement);
  const scene = new Scene(); scene.background = new Color(0x0b1424);
  scene.environment = studyEnvironment(renderer);
  scene.environmentIntensity = .66;
  const camera = new PerspectiveCamera(layout.DESK_CAMERA.fov, innerWidth / innerHeight, 1.3, 3200);
  camera.position.copy(layout.DESK_CAMERA.position);
  const deskRoot = new Group(), villageRoot = new Group(), interiorsRoot = new Group();
  const light = new DirectionalLight(0xffe6ce, 2.4); light.position.set(-15, 30, 20);
  scene.add(deskRoot, villageRoot, interiorsRoot, new HemisphereLight(0xd2e4ff, 0xa59595, 1.8), light);
  const quality = createQuality(renderer, events);
  const collision = createCollision(), audio = createAudio();
  // Debug (Lead #029): stabile Audio-Zählung für Tests (welche SFX/Tracks wurden angefordert), unabhängig von Synthese-Interna.
  if (new URLSearchParams(location.search).has('debug')) {
    const calls: Record<string, number> = {}; const count = (k: string) => { calls[k] = (calls[k] ?? 0) + 1; };
    const { sfx, music: play } = audio;
    audio.sfx = (name, opts) => { count(`sfx:${name}`); sfx.call(audio, name, opts); };
    audio.music = (track) => { count(`music:${track}`); play.call(audio, track); };
    Object.assign(window, { __SHIPIT_AUDIO__: calls });
  }
  const controls = createInput(renderer.domElement, () => { if (playing(state.current)) state.go('pause'); });
  const { input } = controls;
  const debug = new URLSearchParams(location.search).has('debug');
  const player: Ctx['player'] = { position: new Vector3(), yaw: 0, object: null };
  const interact = createInteract(player.position, events, () => playing(state.current));
  let audioReady: Promise<void> | undefined;
  let unlocked = false;
  let track: MusicTrack = 'desk';
  function unlockAudio() {
    if (audioReady || !FEATURES.music) return;
    audioReady = audio.unlock().then(() => { unlocked = true; audio.music(track); }).catch(() => { audioReady = undefined; });
  }
  // A1 (Lead #029): Klicks auf UI/Canvas entsperren den Ton. Die Taste M vor dem ersten Klick merkt sich nur den Stumm-Wunsch,
  // die Musik startet erst nach einem Klick, dann mit diesem Wunsch.
  function music(fromKey = false) {
    if (!fromKey || audioReady) unlockAudio();
    audio.setMuted(!audio.muted); events.emit('music:toggle', { muted: audio.muted });
  }
  const ui = createHud(parent, camera, {
    start() { unlockAudio(); if (FEATURES.village && state.go('flyin') && !debug) input.lock(); },
    shake() { unlockAudio(); if (FEATURES.shake) events.emit('shake', { strength: 1, source: 'button' }); },
    music: () => music(false), quality: quality.set,
    resume() { if (state.current === 'pause' && state.go(state.previous) && !debug) input.lock(); },
    desk() { state.go('flyout'); },
  });
  parent.addEventListener('click', unlockAudio);
  renderer.domElement.addEventListener('click', () => { if (playing(state.current) && !debug) input.lock(); });
  const ctx: Ctx = { renderer, scene, camera, deskRoot, villageRoot, interiorsRoot, state, events, input, quality,
    features: FEATURES, collision, interact, audio, hud: ui.hud, layout, player, debug };
  const desk = buildDesk(quality.level), globe = buildGlobe(quality.level), village = buildVillage(quality.level);
  const center = new Vector3().copy(layout.GLOBE_CENTER);
  deskRoot.scale.setScalar(layout.DESK_SCALE);
  deskRoot.position.copy(center).addScaledVector(desk.anchors!.globeCenter, -layout.DESK_SCALE);
  deskRoot.add(desk.root);
  const pivot = new Group(); pivot.position.copy(center); scene.add(pivot);
  villageRoot.position.copy(center).negate(); pivot.add(globe.root, villageRoot);
  villageRoot.add(village.root);
  for (const collider of village.colliders ?? []) collision.add(collider, 'village');
  const walker = createPlayer(ctx);
  const flight = createDesk(ctx, pivot, walker.cameraPose);
  const houses = createHouses(ctx, village, buildInteriors(quality.level), walker.place);
  const sleigh = createSleigh(ctx, village, walker.place);
  const presents = createPresents(ctx, houses.anchors);
  const npcs = createNpcs(ctx, houses.anchors);
  const fx = createFx(ctx, desk.anchors ?? {}, houses.anchors);
  const debugPanel = createDebug(ctx, parent, { ...controls, place: walker.place, skipFlyin: flight.skipFlyin, anchors: () => houses.anchors, fxInfo: fx.info });
  if (debug) Object.assign(Reflect.get(window, '__SHIPIT__'), {
    emitSnowballHit(targetId: string) {
      const position = houses.anchors[targetId];
      if (!targetId.startsWith('npc:') || !position) return false;
      events.emit('snowball:hit', { targetId, position: position.clone() });
      return true;
    },
  });
  // Lead #028: Am Schreibtisch ist das Dorf eine Miniatur (Figuren ca. 4 px). Figuren und Schlitten werden dort nicht gezeichnet
  // (sparen ca. 110 Draw Calls inkl. Schatten) und blenden im Einflug ab halber Strecke ein. Mit 1-Mesh-GLB-Figuren (Auftrag 027) prüfen, ob das noch nötig ist.
  let miniHidden: boolean | null = null;
  const miniDetail = (show: boolean) => {
    if (miniHidden === !show) return; miniHidden = !show;
    villageRoot.traverse((c) => { if (/^(character:|sleigh$)/.test(c.name)) c.visible = show; });
  };
  const globeCenter = new Vector3().copy(layout.GLOBE_CENTER);
  events.on('state:change', ({ to, from }) => {
    if (to === 'desk') miniDetail(false);
    if (to === 'village' || to === 'interior' || to === 'sleigh' || to === 'finale') miniDetail(true);
    const location = to === 'pause' ? from : to;
    const inside = location === 'interior';
    interiorsRoot.visible = inside; pivot.visible = villageRoot.visible = !inside; deskRoot.visible = !inside && FEATURES.desk;
    ui.hud.show(to === 'desk' ? 'desk' : to === 'pause' ? 'pause' : playing(to) ? 'game' : 'none');
    if (to === 'pause' || to === 'flyout' || to === 'desk') { input.unlock(); controls.clear(); }
    if (to === 'desk') { state.data.flags = {}; state.data.carrying = null; }
    if (to === 'desk' || (to === 'village' && from !== 'pause')) {
      events.emit('location:change', { location: to });
    }
  });
  events.on('location:change', ({ location }) => {
    if (location !== track && unlocked) audio.music(location);
    track = location;
    if (location === 'village') audio.ambience('village', .75);
    else if (location !== 'desk') audio.ambience('none');
  });
  events.on('music:toggle', ({ muted }) => ui.syncMusic(muted));
  events.on('quality:change', ({ level }) => ui.syncQuality(level));
  ui.hud.setCounters(state.data);
  function resize() {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight);
  }
  addEventListener('resize', resize); resize();
  state.go('desk');
  let last: number | undefined;
  renderer.setAnimationLoop((ms) => {
    const realDt = last === undefined ? 1 / 60 : (ms - last) / 1000;
    const dt = Math.min(Math.max(realDt, 0), .05); last = ms;
    if (input.pressed('music')) music(true);
    if (input.pressed('pause')) {
      if (state.current === 'pause') state.go(state.previous);
      else if (playing(state.current)) state.go('pause');
    }
    flight.update(realDt, ms / 1000);
    if (state.current === 'flyin' || state.current === 'flyout') miniDetail(camera.position.distanceTo(globeCenter) < layout.GLOBE_RADIUS * 1.6);
    walker.update(dt, ms / 1000);
    houses.update(dt, ms / 1000);
    sleigh.update(dt, ms / 1000);
    presents.update(dt, ms / 1000);
    npcs.update(dt, ms / 1000);
    if (input.pressed('interact')) interact.trigger();
    houses.lateUpdate(dt, ms / 1000);
    const nearest = interact.nearest();
    ui.hud.setPrompt(!nearest ? null : typeof nearest.label === 'function' ? nearest.label() : nearest.label);
    if (deskRoot.visible) desk.update?.(dt, ms / 1000);
    if (pivot.visible) { globe.update?.(dt, ms / 1000); village.update?.(dt, ms / 1000); }
    fx.update(dt, ms / 1000);
    fx.render(dt);
    ui.update(); debugPanel.update(realDt); input.endFrame();
  });
  return ctx;
}
