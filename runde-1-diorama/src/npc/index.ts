import { Vector3 } from 'three';
import type { Ctx, System } from '../core/types';
import { buildCharacter } from '../world';
import { createBehavior } from './behavior';
import { baker, carrot, choir, cinnamon, elf, reindeer, snowball, snowman } from './dialogs';
import { createErrand } from './errands';
import { carrotProp, cinnamonProp, snowmanNose } from './props';
import { bindQuestList } from './quest-list';

type Kind = Parameters<typeof buildCharacter>[0];
type Room = keyof Ctx['layout']['INTERIORS'];
interface Actor {
  id: string;
  name: string;
  kind: Kind;
  spot: Vector3;
  room?: Room;
  touch?: Vector3;
  label?: () => string;
  onTalk?: () => string[];
  lines: () => string[];
  waypoints?: Vector3[];
}

export function createNpcs(ctx: Ctx, anchors: Record<string, Vector3>): System & { forEachOutdoorPosition(visit: (position: Vector3) => void): void } {
  const { state, player, layout, events, interact, hud, audio } = ctx;
  const data = state.data;
  bindQuestList(ctx, { presents: '5 Geschenke verteilen', carrot: carrot.title, cinnamon: cinnamon.title });
  const outside = () => state.current === 'village';
  const inside = (room: Room) => state.current === 'interior' && data.currentHouse === room;
  const exteriorAnchor = (id: string, fallback: Vector3) => (anchors[id]?.y >= 0 ? anchors[id] : fallback).clone();
  function doorway(room: Room, sideways: number, forward: number) {
    const house = layout.HOUSES.find((h) => h.id === room)!;
    const center = new Vector3(house.x, 0, house.z);
    const normal = center.clone().negate().normalize();
    const door = anchors[`door:${room}`] ?? center.addScaledVector(normal, 4.2);
    return door.clone().addScaledVector(normal, forward).addScaledVector(new Vector3(-normal.z, 0, normal.x), sideways);
  }
  const extras = ctx.features.npcs && ctx.features.extraNpcs;
  const snowSpot = exteriorAnchor('npc:snowman', new Vector3(layout.SNOWMAN.x, 0, layout.SNOWMAN.z));
  const carrotSpot = exteriorAnchor('carrot:pond', new Vector3(layout.POND.x + layout.POND.radius + .8, 0, layout.POND.z - 1.2));
  const carrotItem = carrotProp(.69, true);
  const carrotQuest = extras ? createErrand(ctx, anchors, { ...carrot, id: 'carrot', key: 'carrot:pond',
    spot: carrotSpot, item: carrotItem, available: outside }) : null;
  if (carrotQuest) {
    carrotItem.children.forEach((part) => { part.position.y += .23; });
    carrotItem.rotation.y = Math.PI / 4;
    ctx.villageRoot.add(carrotItem);
  }
  const roomSpot = (key: string, room: Room, x: number, z: number) => {
    const spec = layout.INTERIORS[room];
    const anchor = anchors[key];
    return anchor && Math.abs(anchor.y - layout.INTERIOR_Y) < .1 ? anchor.clone()
      : new Vector3(spec.x + x, layout.INTERIOR_Y, spec.z + z);
  };
  const bakerSpot = roomSpot('npc:baker', 'bakery', 2.45, -1.65);
  const bakeryOpen = ctx.features.interiors && !!anchors['inside:bakery'] && !!anchors['door:bakery'];
  const workshopOpen = ctx.features.extraHouses && !!anchors['inside:workshop'] && !!anchors['door:workshop'];
  const cinnamonItem = extras && bakeryOpen && workshopOpen ? cinnamonProp() : null;
  const cinnamonQuest = cinnamonItem ? createErrand(ctx, anchors, { ...cinnamon, handsFull: carrot.handsFull,
    id: 'cinnamon', key: 'cinnamon:workshop', spot: roomSpot('cinnamon:workshop', 'workshop', 3.2, -3.1),
    item: cinnamonItem, available: () => inside('workshop') }) : null;
  if (cinnamonItem) ctx.interiorsRoot.add(cinnamonItem);
  let cookiesGiven = false;
  let setNose: ((show: boolean) => void) | undefined;
  let joke = 0;
  const cast: Actor[] = [
    { id: 'elf', name: 'Elf-Vorarbeiter', kind: 'elf', spot: exteriorAnchor('npc:foreman', doorway('workshop', -2.35, 1.15)), lines: () => {
      if (data.presentsTotal === 0) return elf.unavailable;
      if (data.presents === data.presentsTotal) return elf.done;
      return data.flags.presents ? elf.active(data.presentsTotal - data.presents) : elf.offer;
    } },
    { id: 'snowman', name: 'Schneemann', kind: 'snowman', spot: snowSpot,
      lines: () => {
        if (carrotQuest?.deliver(snowSpot)) { setNose?.(true); return carrot.received; }
        return snowman[joke++ % snowman.length];
      } },
    { id: 'baker', name: 'Bäckerin', kind: 'baker', spot: doorway('bakery', 2.7, 1.1), lines: () => baker.doorstep },
  ];
  if (bakeryOpen) cast.push({ id: 'baker:inside', name: 'Bäckerin', kind: 'baker', room: 'bakery', spot: bakerSpot,
    lines() {
      if (cinnamonQuest?.deliver(bakerSpot)) return baker.returning;
      if (!cookiesGiven || !cinnamonQuest) {
        cookiesGiven = true;
        hud.toast(baker.cookieToast); audio.sfx('present', { at: bakerSpot });
        if (cinnamonQuest) { cinnamonQuest.start(); return [...baker.cookies, ...baker.offer]; }
        return baker.cookies;
      }
      return cinnamonQuest.phase === 'done' ? baker.done : baker.waiting;
    },
  });
  if (carrotQuest) carrot.children.forEach((child, i) => {
    const sign = i === 0 ? -1 : 1;
    const spot = snowSpot.clone().add(new Vector3(sign * 1.6, 0, 1.2));
    cast.push({ id: `child-${i + 1}`, kind: 'child', name: child.name, spot,
      waypoints: [spot.clone().add(new Vector3(sign * .9, 0, .8)), spot.clone().add(new Vector3(sign * .65, 0, -.75)), spot],
      lines() {
        const lines = child[carrotQuest.phase];
        carrotQuest.start();
        return lines;
      },
    });
  });
  let singing = false;
  if (extras) {
    const choirSpot = exteriorAnchor('npc:choir', doorway('chapel', -3.6, 2));
    choir.singers.forEach(({ name, lines }, i) => {
      const spot = choirSpot.clone().add(new Vector3((i - 1) * 1.5, 0, i === 1 ? .35 : 0));
      cast.push({ id: `choir-${i + 1}`, name, kind: 'singer', spot, lines: () => lines,
        label: () => singing ? choir.stop : choir.listen,
        onTalk() {
          singing = !singing;
          events.emit('location:change', { location: singing ? 'chapel' : 'village' });
          return singing ? lines : choir.ending;
        },
      });
    });
    reindeer.animals.forEach(({ name, lines }, i) => {
      const key = `npc:reindeer-${i + 1}`;
      const offset = (i === 0 ? -1 : 1) * 1.55;
      const spot = exteriorAnchor(key, new Vector3(layout.STABLE.x - 2.6, 0, layout.STABLE.z + offset));
      // Die Stall-Kollision hält den Spieler draußen; beide Tiere sind am offenen Eingang erreichbar.
      const touch = new Vector3(layout.STABLE.x - 4.65, 0, layout.STABLE.z + offset);
      cast.push({ id: `reindeer-${i + 1}`, name, kind: 'reindeer', spot, touch, lines: () => lines,
        label: () => `${name} ${reindeer.pet}`,
        onTalk() {
          events.emit('interact', { id: 'pet:reindeer' });
          audio.sfx('heart', { at: spot }); hud.toast(reindeer.toast(name));
          return lines;
        },
      });
    });
  }
  let dialog: { id: string; spot: Vector3; expires: number } | null = null;
  function closeDialog() {
    if (!dialog) return;
    const { id } = dialog;
    state.dialog = null; dialog = null; hud.closeBubble();
    events.emit('dialog:close', { npcId: id });
  }
  function openDialog(id: string, name: string, lines: string[], spot: Vector3, height: number) {
    closeDialog();
    const head = new Vector3();
    state.dialog = id; dialog = { id, spot, expires: performance.now() + 7800 };
    hud.bubble(id, name, lines, () => { head.copy(spot); head.y += height; return head; });
    events.emit('dialog:open', { npcId: id });
  }
  const actors = ctx.features.npcs ? cast.map(({ id, kind, name, spot, room, lines, waypoints, touch, label, onTalk }) => {
    const key = `npc:${id}`;
    anchors[key] = touch ?? spot;
    if (touch) anchors[`pet:${id}`] = spot;
    const character = buildCharacter(kind, id === 'choir-2' ? 'villager' : undefined);
    if (kind === 'snowman' && carrotQuest) { setNose = snowmanNose(character); setNose(false); }
    (room ? ctx.interiorsRoot : ctx.villageRoot).add(character.root);
    const behavior = createBehavior(character, spot, waypoints);
    if (kind === 'reindeer') character.root.rotation.y = -Math.PI / 2;
    const enabled = () => room ? inside(room) : outside();
    const height = kind === 'elf' || kind === 'child' ? 1.45 : 2.05;
    interact.register({ id: key, position: touch ?? behavior.position, radius: 2.5, label: label ?? `Mit ${name} sprechen`, enabled,
      onInteract() {
        if (!onTalk && dialog?.id === id) { closeDialog(); return; }
        openDialog(id, name, onTalk ? onTalk() : lines(), behavior.position, height);
      } });
    return { id, name, kind, room, enabled, behavior, height };
  }) : [];
  if (ctx.features.snowballs) events.on('snowball:hit', ({ targetId }) => {
    const actor = actors.find(({ id, enabled }) => `npc:${id}` === targetId && enabled());
    if (!actor) return;
    const child = actor.kind === 'child';
    actor.behavior.react(performance.now() / 1000, child);
    if (actor.kind === 'snowman') openDialog(actor.id, actor.name, snowball.snowman, actor.behavior.position, actor.height);
    else {
      audio.sfx('laugh', { at: actor.behavior.position });
      hud.toast(child ? snowball.child(actor.name) : snowball.adult(actor.name));
    }
  });
  events.on('state:change', ({ to }) => {
    closeDialog();
    if (singing && to !== 'village') {
      singing = false;
      if (to === 'pause' || to === 'finale') events.emit('location:change', { location: 'village' });
    }
    if (to === 'desk') {
      joke = 0; cookiesGiven = false; setNose?.(false);
      for (const actor of actors) actor.behavior.reset();
    }
  });
  return {
    forEachOutdoorPosition(visit) {
      for (const actor of actors) if (!actor.room) visit(actor.behavior.position);
    },
    update(dt, t) {
      if (dialog && (dialog.expires <= performance.now() || player.position.distanceToSquared(dialog.spot) > 25)) closeDialog();
      if (state.current === 'pause') return;
      for (const actor of actors) {
        if (actor.room ? !ctx.interiorsRoot.visible : !ctx.villageRoot.visible) continue;
        actor.behavior.update(dt, t, actor.enabled() ? player.position : null, dialog?.id === actor.id, singing && actor.kind === 'singer');
      }
    },
  };
}
