import { Vector3 } from 'three';
import type { Ctx, System } from '../core/types';
import { buildCharacter } from '../world';
import { createBehavior } from './behavior';
import { baker, elf, snowman } from './dialogs';
import { bindQuestList } from './quest-list';

type Kind = Parameters<typeof buildCharacter>[0];
type Room = keyof Ctx['layout']['INTERIORS'];
interface Actor {
  id: string;
  name: string;
  kind: Kind;
  spot: Vector3;
  room?: Room;
  lines: () => string[];
  waypoints?: Vector3[];
}

export function createNpcs(ctx: Ctx, anchors: Record<string, Vector3>): System {
  const { state, player, layout, events, interact, hud } = ctx;
  const data = state.data;
  bindQuestList(ctx, { presents: '5 Geschenke verteilen' });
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
  let joke = 0;
  const cast: Actor[] = [
    { id: 'elf', name: 'Elf-Vorarbeiter', kind: 'elf', spot: exteriorAnchor('npc:foreman', doorway('workshop', -2.35, 1.15)), lines: () => {
      if (data.presentsTotal === 0) return elf.unavailable;
      if (data.presents === data.presentsTotal) return elf.done;
      return data.flags.presents ? elf.active(data.presentsTotal - data.presents) : elf.offer;
    } },
    { id: 'snowman', name: 'Schneemann', kind: 'snowman', spot: exteriorAnchor('npc:snowman', new Vector3(layout.SNOWMAN.x, 0, layout.SNOWMAN.z)),
      lines: () => snowman[joke++ % snowman.length] },
    { id: 'baker', name: 'Bäckerin', kind: 'baker', spot: doorway('bakery', 2.7, 1.1), lines: () => baker.doorstep },
  ];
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
  const actors = ctx.features.npcs ? cast.map(({ id, kind, name, spot, room, lines, waypoints }) => {
    const key = `npc:${id}`;
    anchors[key] = spot;
    const character = buildCharacter(kind);
    (room ? ctx.interiorsRoot : ctx.villageRoot).add(character.root);
    const behavior = createBehavior(character, spot, waypoints);
    const enabled = () => room ? inside(room) : outside();
    const height = kind === 'elf' || kind === 'child' ? 1.45 : 2.05;
    interact.register({ id: key, position: behavior.position, radius: 2.5, label: `Mit ${name} sprechen`, enabled,
      onInteract() {
        if (dialog?.id === id) { closeDialog(); return; }
        openDialog(id, name, lines(), behavior.position, height);
      } });
    return { id, room, enabled, behavior };
  }) : [];
  events.on('state:change', ({ to }) => {
    closeDialog();
    if (to === 'desk') { joke = 0; for (const actor of actors) actor.behavior.reset(); }
  });
  return {
    update(dt, t) {
      if (dialog && (dialog.expires <= performance.now() || player.position.distanceToSquared(dialog.spot) > 25)) closeDialog();
      if (state.current === 'pause') return;
      for (const actor of actors) {
        if (actor.room ? !ctx.interiorsRoot.visible : !ctx.villageRoot.visible) continue;
        actor.behavior.update(dt, t, actor.enabled() ? player.position : null, dialog?.id === actor.id);
      }
    },
  };
}
