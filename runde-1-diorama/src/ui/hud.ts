import { Vector3, type PerspectiveCamera } from 'three';
import { CONTROLS_HELP } from '../config/controls';
import type { Hud, Quality } from '../core/types';
import './hud.css';

export function createHud(parent: HTMLElement, camera: PerspectiveCamera, actions: {
  start(): void; shake(): void; music(): void; quality(level: Quality): void; resume(): void; desk(): void;
}) {
  const ui = document.createElement('div');
  ui.className = 'ship-ui';
  parent.append(ui);
  const append = <K extends keyof HTMLElementTagNameMap>(tag: K, id: string, into: HTMLElement = ui, text = '') => {
    const el = document.createElement(tag); el.id = id; el.textContent = text; into.append(el); return el;
  };
  const button = (into: HTMLElement, id: string, label: string, action: () => void) => {
    const b = append('button', id, into, label); b.type = 'button'; b.onclick = action; return b;
  };
  const desk = append('section', 'desk-menu');
  append('h1', 'game-title', desk, 'Die Schneekugel');
  button(desk, 'start', 'Start', actions.start);
  button(desk, 'shake', 'Schütteln', actions.shake);
  const music = button(desk, 'music', 'Musik: an', actions.music);
  const qualityLabel = append('label', 'quality-label', desk, 'Qualität ');
  const quality = document.createElement('select'); quality.id = 'quality'; qualityLabel.append(quality);
  for (const [value, label] of [['low', 'Niedrig'], ['medium', 'Mittel'], ['high', 'Hoch']]) quality.add(new Option(label, value));
  quality.value = 'medium'; quality.onchange = () => actions.quality(quality.value as Quality);

  const card = append('div', 'christmas-card');
  card.setAttribute('aria-hidden', 'true');
  // Auftraggeber N16: zweizeiliger Gruß, Umbruch nach „Familie“.
  const greeting = append('p', 'card-greeting', card);
  greeting.append('Wir wünschen dir und deiner Familie', document.createElement('br'), 'ein frohes Weihnachtsfest');
  const signature = append('p', 'card-signature', card, 'Till, Bibi und Hydra');
  greeting.className = signature.className = 'card-lettering';
  const logo = append('img', 'card-brand', card);
  logo.src = `${import.meta.env.BASE_URL}brand/shipit-adventure.png`;
  logo.alt = 'Ship It Adventure';
  logo.width = 837; logo.height = 121;

  const cabinHint = append('div', 'cabin-hint'); cabinHint.hidden = true;
  const cabinGlint = append('div', 'cabin-glint'); cabinGlint.hidden = true;
  cabinGlint.setAttribute('aria-hidden', 'true');
  const game = append('section', 'game-hud');
  const counters = append('div', 'counters', game);
  const presentsCount = append('span', 'present-count', counters);
  counters.append(' · ');
  const starsCount = append('span', 'star-count', counters);
  const quests = append('ul', 'quests', game);
  const prompt = append('div', 'prompt', game);
  const pause = append('section', 'pause-menu');
  append('h2', 'pause-title', pause, 'Pause');
  const help = append('ul', 'controls-help', pause);
  for (const [index, { keys, action }] of CONTROLS_HELP.entries()) {
    if (keys !== 'F') append('li', `help-${index}`, help, `${keys} – ${action}`);
  }
  button(pause, 'resume', 'Weiterspielen', actions.resume);
  button(pause, 'return-desk', 'Zurück zum Schreibtisch', actions.desk);
  const toast = append('div', 'toast'); toast.setAttribute('role', 'status'); toast.hidden = true;
  const bubble = append('div', 'speech'); bubble.hidden = true;
  const fade = append('div', 'fade');
  const flash = append('div', 'flash');
  const projected = new Vector3();
  const cameraSpace = new Vector3();
  let anchor: (() => Vector3) | null = null;
  let toastTimer = 0;
  let flashAnimation: Animation | undefined;
  const hud: Hud = {
    setPrompt(text) { prompt.textContent = text ? `E – ${text}` : ''; prompt.hidden = !text; },
    toast(text, ms = 2600) {
      clearTimeout(toastTimer); toast.textContent = text; toast.hidden = false;
      toastTimer = window.setTimeout(() => { toast.hidden = true; }, ms);
    },
    setCounters(c) {
      presentsCount.textContent = `Geschenke ${c.presents}/${c.presentsTotal}`;
      starsCount.textContent = `Sterne ${c.stars}/${c.starsTotal}`;
    },
    setQuests(list) {
      quests.replaceChildren(...list.map(({ title, progress, done }) => {
        const li = document.createElement('li'); li.textContent = `${done ? '✓ ' : ''}${title}${progress ? ` · ${progress}` : ''}`; return li;
      }));
      quests.hidden = !list.length;
    },
    bubble(npcId, speaker, lines, worldAnchor) {
      bubble.dataset.npc = npcId; anchor = worldAnchor;
      const heading = document.createElement('strong'); heading.textContent = speaker;
      bubble.replaceChildren(heading, ...lines.map((text) => { const p = document.createElement('p'); p.textContent = text; return p; }));
    },
    closeBubble() { anchor = null; bubble.hidden = true; delete bubble.dataset.npc; },
    fade(toBlack, ms = 175) {
      fade.style.transitionDuration = `${ms}ms`; fade.style.opacity = toBlack ? '1' : '0';
      return new Promise((resolve) => window.setTimeout(resolve, ms));
    },
    flash(color = '#e0f6ff', ms = 420) {
      flashAnimation?.cancel(); flash.style.background = color;
      flashAnimation = flash.animate([{ opacity: 0 }, { opacity: 0.85, offset: 0.19 }, { opacity: 0 }], ms);
    },
    show(mode) {
      card.dataset.visible = String(mode === 'desk');
      card.setAttribute('aria-hidden', String(mode !== 'desk'));
      desk.hidden = mode !== 'desk'; game.hidden = mode !== 'game'; pause.hidden = mode !== 'pause';
      if (mode === 'desk') { clearTimeout(toastTimer); toast.hidden = true; }
    },
  };
  hud.show('none');
  return {
    hud,
    setCabinHint(text: string | null, point?: { x: number; y: number }) {
      if (cabinHint.textContent !== (text ?? '')) cabinHint.textContent = text ?? '';
      cabinHint.hidden = !text;
      cabinGlint.hidden = !text || !point || Math.abs(point.x) > 1 || Math.abs(point.y) > 1;
      if (point && !cabinGlint.hidden) {
        cabinGlint.style.left = `${(1 + point.x) * 50}%`;
        cabinGlint.style.top = `${(1 - point.y) * 50}%`;
      }
    },
    syncMusic(muted: boolean) { music.textContent = `Musik: ${muted ? 'aus' : 'an'}`; music.setAttribute('aria-pressed', String(muted)); },
    syncQuality(level: Quality) { quality.value = level; },
    update() {
      if (!anchor) return;
      const position = anchor();
      cameraSpace.copy(position).applyMatrix4(camera.matrixWorldInverse);
      projected.copy(position).project(camera);
      const onScreen = cameraSpace.z < 0 && Math.abs(projected.x) <= 1 && Math.abs(projected.y) <= 1;
      bubble.hidden = game.hidden;
      if (!bubble.hidden) {
        bubble.style.left = `${onScreen ? Math.max(19, Math.min(81, (projected.x + 1) * 50)) : 50}%`;
        bubble.style.top = `${onScreen ? Math.max(30, Math.min(83, (1 - projected.y) * 50)) : 40}%`;
      }
    },
  };
}
