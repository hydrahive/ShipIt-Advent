import { prepareStartTextures } from '../world/startTextures';
import { nightEnvironment } from '../world/nightEnvironment';
import { villageContactName } from '../world/villageContact';
import { cabinEnvironment } from '../world/cabin/environment';
import { createVillageLife } from '../npc/villageLife';
import { followMoon } from '../world/moon';
import { studyEnvironment } from '../world/studyEnvironment';
import { NeutralToneMapping, SRGBColorSpace, Color, DirectionalLight, Group, HemisphereLight, MeshBasicMaterial, PerspectiveCamera, Scene, Vector3, WebGLRenderer, WebGLRenderTarget } from 'three';
import { createAudio } from '../audio';
import { applyFeatureOverrides, FEATURES } from '../config/features';
import * as layout from '../config/layout';
import { createFx } from '../fx';
import { createCabinStub } from '../gameplay/cabin-stub';
import { createCabinInteraction } from '../gameplay/cabin-interaction';
import { createCabinCamera } from '../gameplay/cabin-camera';
import { createDesk } from '../gameplay/desk';
import { createHouses } from '../gameplay/houses';
import { createPlayer } from '../gameplay/player';
import { createSleigh } from '../gameplay/sleigh';
import { createPresents } from '../gameplay/presents';
import { createNpcs } from '../npc';
import { bindDeskTouch, createTouch } from '../ui/touch';
import { createHud } from '../ui/hud';
import { createWishScroll } from '../ui/wish-scroll';
import { buildCabin, buildDesk, buildGlobe, buildInteriors, buildVillage, villageFogScale } from '../world';
import { createCollision } from './collision';
import { createDebug } from './debug';
import { createEvents } from './events';
import { createInput } from './input';
import { createInteract } from './interact';
import { createQuality } from './quality';
import { createState } from './state';
import type { Ctx, GameState, MusicTrack } from './types';

const playing = (state: GameState) => state === 'village' || state === 'interior' || state === 'sleigh' || state === 'finale';

export async function createApp(parent: HTMLElement) {
  applyFeatureOverrides();
  const events = createEvents(), state = createState(events);
  const debug = new URLSearchParams(location.search).has('debug');
  const renderer = new WebGLRenderer({ antialias: true });
  renderer.toneMapping = NeutralToneMapping; // Lead #033: AgX entsättigte die blaue Stunde (Sättigung 24,6 → 96,8 mit Neutral)
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = SRGBColorSpace;
  parent.append(renderer.domElement);
  const scene = new Scene(); scene.background = new Color(0x0b1424);
  let studyReady = false;
  scene.environmentIntensity = .66; // am Schreibtisch; im Dorf .30 (siehe state:change)
  const camera = new PerspectiveCamera(layout.DESK_CAMERA.fov, innerWidth / innerHeight, layout.DESK_NEAR, layout.DESK_FAR);
  camera.position.copy(layout.DESK_CAMERA.position);
  camera.position.y += layout.DESK_FRAME_OFFSET_Y;
  const deskRoot = new Group(), villageRoot = new Group(), interiorsRoot = new Group();
  const light = new DirectionalLight(0xffe6ce, 2.4); light.position.set(-15, 30, 20);
  // Lead #033 (Feedback N8 „extrem nebelig“): Der Schleier kam nicht vom Dunst-Shader (A/B: Dunst 0 → Kontrast unverändert),
  // sondern von zwei überlagerten Hemisphären-Lichtern (1,8 global + 1,36 im Dorf) und AgX-Entsättigung. Gemessen (Ego, Dorf):
  // vorher p2 111 / Sättigung 24,6 → nachher p2 33 / Sättigung 96,8 (Bildanalyse 8 → 2 Nebel). Global-Hemi nur am Schreibtisch voll.
  const hemi = new HemisphereLight(0xd2e4ff, 0xa59595, 1.8);
  scene.add(deskRoot, villageRoot, interiorsRoot, hemi, light);
  const quality = createQuality(renderer, events);
  const collision = createCollision(), audio = createAudio();
  // Debug (Lead #029): stabile Audio-Zählung für Tests (welche SFX/Tracks wurden angefordert), unabhängig von Synthese-Interna.
  if (new URLSearchParams(location.search).has('debug')) {
    const calls: Record<string, number> = {}; const count = (k: string) => { calls[k] = (calls[k] ?? 0) + 1; };
    const { sfx, music: play } = audio;
    audio.sfx = (name, opts) => { count(`sfx:${name}`); sfx.call(audio, name, opts); };
    audio.music = (track) => { count(`music:${track}`); play.call(audio, track); };
    Object.assign(window, { __SHIPIT_AUDIO__: calls, __SHIPIT_TUNE__: { renderer, fog: villageFogScale } });
  }
  const controls = createInput(renderer.domElement, () => { if (playing(state.current)) state.go('pause'); }, !FEATURES.touch);
  const { input } = controls;
  const touch = FEATURES.touch ? createTouch(parent, controls, FEATURES.snowballs) : undefined;
  if (touch) parent.classList.add('touch-enabled');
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
  function startDesk() { unlockAudio(); if (FEATURES.village && state.go('flyin') && !debug) input.lock(); }
  function shakeDesk() { unlockAudio(); if (FEATURES.shake) events.emit('shake', { strength: 1, source: 'button' }); }
  const ui = createHud(parent, camera, {
    start: startDesk, shake: shakeDesk,
    music: () => music(false), quality: quality.set,
    resume() { if (state.current === 'pause' && state.go(state.previous) && !debug) input.lock(); },
    desk() { state.go('flyout'); },
  });
  parent.addEventListener('click', unlockAudio);
  renderer.domElement.addEventListener('click', () => { if (playing(state.current) && !debug) input.lock(); });
  const ctx: Ctx = { renderer, scene, camera, deskRoot, villageRoot, interiorsRoot, state, events, input, quality,
    features: FEATURES, collision, interact, audio, hud: ui.hud, layout, player, debug };
  const cabin = FEATURES.cabin && FEATURES.desk ? buildCabin(quality.level) : undefined;
  const desk = cabin ?? buildDesk(quality.level), village = buildVillage(quality.level);
  if (cabin) {
    const loading = document.createElement('div');
    loading.textContent = 'Die Almhütte wird vorbereitet …';
    loading.setAttribute('role', 'status');
    loading.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center;background:#101927;color:#fff3d4;font:16px system-ui;z-index:10';
    parent.append(loading);
    try { await prepareStartTextures(cabin.root, renderer); }
    catch (error) { console.warn('Hüttentexturen konnten nicht vollständig vorbereitet werden.', error); }
    finally { loading.remove(); }
  }
  const environmentStart = performance.now();
  const studyEnv = cabin ? cabinEnvironment(renderer, cabin) : studyEnvironment(renderer);
  const nightEnv = FEATURES.dorfLook ? nightEnvironment(renderer) : undefined;
  if (debug) performance.measure('shipit:pmrem', { start: environmentStart, end: performance.now() });
  if (cabin) {
    events.on('quality:change', ({level}) => cabin.setQuality(level));
    if (debug) Object.assign(window, { __SHIPIT_CABIN_WORLD__: cabin });
  }
  const center = new Vector3().copy(layout.GLOBE_CENTER);
  deskRoot.scale.setScalar(layout.DESK_SCALE);
  deskRoot.position.copy(center).addScaledVector(desk.anchors!.globeCenter, -layout.DESK_SCALE);
  deskRoot.add(desk.root);
  // Glas und Kuppel lesen scene.environment beim Aufbau: kurz setzen, danach bis nach dem ersten Schattenpass lösen (Lead #050).
  scene.environment = studyEnv;
  const globe = buildGlobe(quality.level, renderer, camera, scene, FEATURES.desk ? deskRoot : undefined);
  scene.environment = null;
  const pivot = new Group(); pivot.position.copy(center); scene.add(pivot);
  villageRoot.position.copy(center).negate(); pivot.add(globe.root, villageRoot);
  villageRoot.add(village.root);
  for (const collider of village.colliders ?? []) collision.add(collider, 'village');
  const walker = createPlayer(ctx);
  const cabinCamera = FEATURES.cabin && FEATURES.desk ? createCabinCamera(ctx, deskRoot, desk.anchors!.globeCenter) : undefined;
  if (touch && !cabinCamera) bindDeskTouch(renderer.domElement, () => state.current === 'desk', input.pointer);
  const flight = createDesk(ctx, pivot, walker.cameraPose, cabinCamera);
  // Lead #061: echte Hütte (051) bedienen; der Stub bleibt Rückfall, falls die Hütte nicht gebaut wurde.
  const cabinTarget = cabinCamera && (cabin ?? createCabinStub(desk, layout.DESK_SCALE));
  const wish = cabinTarget && createWishScroll(parent);
  const cabinInteraction = cabinTarget && cabinCamera && createCabinInteraction(ctx, cabinTarget, cabinCamera, {
    start: startDesk, shake: shakeDesk, unlockAudio, wish: () => wish && wish.open(), hint: ui.setCabinHint,
  });
  const houses = createHouses(ctx, village, buildInteriors(quality.level), walker.place);
  const sleigh = createSleigh(ctx, village, walker.place);
  const presents = createPresents(ctx, houses.anchors);
  const npcs = createNpcs(ctx, houses.anchors);
  const life = createVillageLife(ctx, npcs.forEachOutdoorPosition);
  const fx = createFx(ctx, desk.anchors ?? {}, houses.anchors);
  const manualClock = debug && new URLSearchParams(location.search).has('manualClock');
  let virtualMs = 0;
  const debugPanel = createDebug(ctx, parent, { ...controls, place: walker.place, skipFlyin: flight.skipFlyin,
    anchors: () => houses.anchors, fxInfo: fx.info,
    step: manualClock ? (dt: number, draw = true) => {
      if (!Number.isFinite(dt) || dt <= 0 || dt > .05) throw new RangeError('Ungültiger Capture-Zeitschritt');
      virtualMs += dt * 1000;
      tick(dt, virtualMs, draw);
    } : undefined,
  });
  if (debug) Object.assign(Reflect.get(window, '__SHIPIT__'), {
    ...(cabinInteraction && { cabin: cabinInteraction.snapshot, aimCabin: cabinInteraction.aim }),
    villageLife: life.debug,
    deskFlight: flight.debugFlight,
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
  const contacts = village.root.getObjectByName(villageContactName);
  const globeCenter = new Vector3().copy(layout.GLOBE_CENTER);
  const moon = village.root.getObjectByName('village-moon') as DirectionalLight;
  const moonFocus = new Vector3();
  const deskAmbient = cabin ? .13 : .66;
  const villageHemi = village.root.children.find(o => o instanceof HemisphereLight) as HemisphereLight | undefined;
  const deskLook = () => {
    hemi.intensity = cabin ? 0 : 1.8;
    light.intensity = cabin ? 0 : 2.4;
    scene.environmentIntensity = deskAmbient;
    if(cabin){moon.intensity=0; moon.castShadow=false; if(villageHemi) villageHemi.intensity=0;}
  };
  const villageLook = () => { hemi.intensity = 0; light.intensity = 0; scene.environmentIntensity = .30; villageFogScale.value = .34;
    if(cabin){moon.intensity=2.45; moon.castShadow=true; if(villageHemi) villageHemi.intensity=.31;}
  };
  events.on('state:change', ({ to, from }) => {
    if (to !== 'desk') wish && wish.close();
    if (to === 'desk' || to === 'flyout') deskLook();
    if (to === 'village' || to === 'interior' || to === 'sleigh' || to === 'finale') villageLook();
    if (to === 'desk') { miniDetail(false); life.setDistant(true); }
    if (to === 'village' || to === 'interior' || to === 'sleigh' || to === 'finale') { miniDetail(true); life.setDistant(false); }
    const location = to === 'pause' ? from : to;
    if (contacts) contacts.visible = location === 'village' || location === 'sleigh' || location === 'finale';
    const inside = location === 'interior';
    interiorsRoot.visible = inside; pivot.visible = villageRoot.visible = !inside; deskRoot.visible = !inside && FEATURES.desk;
    ui.hud.show(to === 'desk' ? 'desk' : to === 'pause' ? 'pause' : playing(to) ? 'game' : 'none');
    if (to === 'pause' || to === 'flyout' || to === 'desk') { input.unlock(); controls.clear(); }
    if (to === 'desk') { state.data.flags = {}; state.data.carrying = null; }
    // Die Außenmusik soll schon beim Rückflug durch den Glasfilter hörbar sein.
    if (to === 'desk' || to === 'flyout' || (to === 'village' && from !== 'pause')) {
      events.emit('location:change', { location: to === 'flyout' ? 'desk' : to });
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
  function tick(realDt: number, ms: number, draw = true) {
    const dt = Math.min(Math.max(realDt, 0), .05);
    if (input.pressed('music')) music(true);
    if (input.pressed('pause')) {
      if (state.current === 'pause') state.go(state.previous);
      else if (playing(state.current)) state.go('pause');
    }
    flight.update(realDt, ms / 1000);
    if (cabinTarget && cabinTarget !== cabin) (cabinTarget as { update(dt: number): void }).update(dt);
    cabinInteraction?.update(dt);
    if (state.current === 'flyin' || state.current === 'flyout') {
      const d = camera.position.distanceTo(globeCenter);
      miniDetail(d < layout.GLOBE_RADIUS * 1.6);
      life.setDistant(d >= layout.GLOBE_RADIUS * 2.5);
      // weiche Lichtüberblendung Schreibtisch → Dorf zwischen 2,5 R und 0,8 R Kameraabstand (Lead #033)
      const k = Math.min(1, Math.max(0, (layout.GLOBE_RADIUS * 2.5 - d) / (layout.GLOBE_RADIUS * 1.7)));
      hemi.intensity = cabin ? 0 : 1.8 * (1 - k); light.intensity = cabin ? 0 : 2.4 * (1 - k);
      if(cabin){moon.intensity=2.45*k; moon.castShadow=k>.12; if(villageHemi) villageHemi.intensity=.31*k;}
      scene.environmentIntensity = deskAmbient + (.30 - deskAmbient) * k; villageFogScale.value = .34 * k;
    }
    walker.update(dt, ms / 1000);
    houses.update(dt, ms / 1000);
    sleigh.update(dt, ms / 1000);
    presents.update(dt, ms / 1000);
    npcs.update(dt, ms / 1000);
    life.update(dt, ms / 1000);
    if (input.pressed('interact')) interact.trigger();
    houses.lateUpdate(dt, ms / 1000);
    const nearest = interact.nearest();
    const prompt = !nearest ? null : typeof nearest.label === 'function' ? nearest.label() : nearest.label;
    ui.hud.setPrompt(prompt); touch?.update(state.current, prompt);
    if (deskRoot.visible) desk.update?.(dt, ms / 1000);
    if (pivot.visible) { globe.update?.(dt, ms / 1000); village.update?.(dt, ms / 1000); }
    if (villageRoot.visible) {
      const mode = state.current === 'pause' ? state.previous : state.current;
      if (playing(mode)) moonFocus.copy(player.position).setY(0);
      else moonFocus.set(0, 0, 0);
      followMoon(moon, moonFocus);
    }
    fx.update(dt, ms / 1000);
    if (draw) {
      if (!studyReady) {
        // ANGLE/Vulkan (NVIDIA): Der erste Schattendurchlauf muss vor dem Anhängen der PMREM-Umgebung laufen,
        // sonst scheitern zwei Depth-Programme der Tannenkronen beim Linken (Auftrag 044/044b, Lead #050).
        // Beides läuft im selben Tick, vor dem ersten sichtbaren Frame.
        const firstShadowStart = performance.now();
        if (cabin && renderer.shadowMap.enabled) {
          // Warm only the depth variants with the original shadow casters. The
          // color pass and transmission must not compile twice at startup.
          const target = new WebGLRenderTarget(1, 1);
          const material = new MeshBasicMaterial({ colorWrite: false });
          const previousTarget = renderer.getRenderTarget();
          const previousMaterial = scene.overrideMaterial;
          scene.overrideMaterial = material;
          renderer.setRenderTarget(target);
          try { renderer.render(scene, camera); }
          finally {
            renderer.setRenderTarget(previousTarget);
            scene.overrideMaterial = previousMaterial;
            material.dispose(); target.dispose();
          }
        } else fx.render(dt);
        if (debug) performance.measure('shipit:first-shadow-frame', { start: firstShadowStart, end: performance.now() });
        scene.environment = studyEnv;
        studyReady = true;
      }
      if (nightEnv) {
        const mode = state.current === 'pause' ? state.previous : state.current;
        const crossing = mode === 'flyin' || mode === 'flyout';
        const outdoor = mode === 'village' || mode === 'sleigh' || mode === 'finale' ||
          (crossing && camera.position.distanceToSquared(globeCenter) < layout.GLOBE_RADIUS ** 2);
        scene.environment = outdoor ? nightEnv.texture : studyEnv;
      }
      fx.render(dt); ui.update(); debugPanel.update(realDt);
    }
    input.endFrame();
  }
  if (!manualClock) {
    let last: number | undefined;
    renderer.setAnimationLoop(ms => {
      const dt = last === undefined ? 1 / 60 : (ms - last) / 1000;
      last = ms;
      tick(dt, ms);
    });
  }
  return ctx;
}
