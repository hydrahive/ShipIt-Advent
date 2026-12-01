import { BoxGeometry, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import type { Ctx } from '../core/types';
import { buildCharacter } from '../world';

const QUEST = 'presents';
const TITLE = '5 Geschenke verteilen';
const up = new Vector3(0, 1, 0);

export function createPresents(ctx: Ctx, anchors: Record<string, Vector3>) {
  const { state, events, player, layout, villageRoot, hud, audio, interact } = ctx;
  const data = state.data;
  const exterior = () => state.current === 'village';
  const targets = layout.HOUSES.flatMap((house) => {
    const door = anchors[`door:${house.id}`];
    if (!house.presentTarget || !door) return [];
    // Seitlich neben der Tür: E vor der Tür bleibt auch während der Quest „Betreten“.
    const tangent = door.clone().sub(new Vector3(house.x, door.y, house.z)).normalize().cross(up);
    const spot = door.clone().addScaledVector(tangent, 1.95);
    const marker = new Group(); marker.position.copy(spot);
    const gift = new Mesh(new BoxGeometry(.65, .56, .65), new MeshStandardMaterial({ color: 0xbb2942, emissive: 0x4c0e18 }));
    gift.position.y = .3;
    const ribbon = new Mesh(new BoxGeometry(.15, .58, .67), new MeshStandardMaterial({ color: 0xffd271, emissive: 0x8c4e1b }));
    ribbon.position.y = .3;
    const pointer = new Mesh(new BoxGeometry(.33, .33, .33), ribbon.material);
    pointer.position.y = 2.0; pointer.rotation.z = Math.PI / 4;
    marker.add(gift, ribbon, pointer); marker.visible = false; villageRoot.add(marker);
    return [{ house, spot, marker, pointer }];
  });
  const active = () => data.flags[QUEST] === true;
  const delivered = new Set<string>();
  const questAvailable = ctx.features.questPresents && ctx.features.npcs && targets.length === 5;
  let dialog: { spot: Vector3; expires: number } | null = null;
  data.presentsTotal = questAvailable ? targets.length : 0;
  function updateQuest() {
    const done = data.presentsTotal > 0 && data.presents === data.presentsTotal;
    hud.setCounters(data);
    hud.setQuests(active() ? [{ id: QUEST, title: TITLE, progress: `${data.presents}/${data.presentsTotal}`, done }] : []);
    if (active()) events.emit('quest:update', { questId: QUEST, progress: data.presents, goal: data.presentsTotal, done });
    for (const { house, marker } of targets) marker.visible = active() && !delivered.has(house.id);
  }
  for (const { house, spot } of targets) {
    const id = `present:${house.id}`;
    anchors[id] = spot;
    interact.register({ id, position: spot, radius: 2, label: `Geschenk ablegen: ${house.name}`,
      enabled: () => exterior() && active() && !delivered.has(house.id), onInteract() {
        delivered.add(house.id); data.presents = delivered.size;
        audio.sfx('present', { at: spot });
        events.emit('present:delivered', { targetId: house.id, count: data.presents, total: data.presentsTotal });
        if (data.presents === data.presentsTotal) {
          data.carrying = null;
          hud.toast('Geschafft! Alle fünf Geschenke sind verteilt. Frohe Weihnachten!', 6500);
          events.emit('finale:start', {});
        } else hud.toast(`Geschenk abgelegt: ${house.name}`);
        updateQuest();
      } });
  }
  function closeDialog() {
    if (state.dialog) events.emit('dialog:close', { npcId: state.dialog });
    state.dialog = null; dialog = null; hud.closeBubble();
  }
  const workshop = layout.HOUSES.find((h) => h.id === 'workshop')!;
  const bakery = layout.HOUSES.find((h) => h.id === 'bakery')!;
  const workshopDoor = anchors['door:workshop'] ?? new Vector3(workshop.x, 0, workshop.z);
  const bakeryDoor = anchors['door:bakery'] ?? new Vector3(bakery.x, 0, bakery.z);
  const cast = [
    { id: 'elf', kind: 'elf', name: 'Elf-Vorarbeiter', spot: workshopDoor.clone().add(new Vector3(1.7, 0, 1.7)),
      lines: () => !questAvailable ? ['Willkommen in der Werkstatt!', 'Heute schnüren wir rote Schleifen.'] :
        delivered.size === targets.length ? ['Alle Geschenke sind angekommen!', 'Danke und frohe Weihnachten!'] :
          ['Kannst du fünf Geschenke verteilen?', 'Lege sie mit E an den goldenen Markierungen ab.'] },
    { id: 'snowman', kind: 'snowman', name: 'Schneemann', spot: anchors['npc:snowman'] ?? new Vector3(layout.SNOWMAN.x, 0, layout.SNOWMAN.z),
      lines: () => ['Servus! Ich passe auf den Dorfplatz auf.', 'Meine Karottennase friert nie.'] },
    { id: 'baker', kind: 'baker', name: 'Bäckerin', spot: bakeryDoor.clone().add(new Vector3(-1, 0, 2.3)),
      lines: () => ['Riechst du den Zimt?', 'In der Bäckerei sind die Plätzchen frisch.'] },
  ] as const;
  const npcs = ctx.features.npcs ? cast.map(({ id, kind, name, spot, lines }) => {
    anchors[`npc:${id}`] = spot;
    const character = buildCharacter(kind);
    character.root.position.copy(spot); villageRoot.add(character.root);
    const head = spot.clone().add(new Vector3(0, kind === 'elf' ? 1.5 : 2, 0));
    interact.register({ id: `npc:${id}`, position: spot, radius: 2.5, label: `Mit ${name} sprechen`,
      enabled: exterior, onInteract() {
        if (state.dialog === id) { closeDialog(); return; }
        closeDialog();
        state.dialog = id; dialog = { spot, expires: performance.now() + 7800 };
        hud.bubble(id, name, lines(), () => head);
        events.emit('dialog:open', { npcId: id });
        if (id === 'elf' && questAvailable && !active()) {
          data.flags[QUEST] = true; data.carrying = 'present'; updateQuest();
        }
      } });
    return { id, spot, character };
  }) : [];
  events.on('state:change', ({ to }) => {
    if (to !== 'village') closeDialog();
    if (to === 'desk') {
      delivered.clear(); data.presents = 0; data.carrying = null; data.flags = {}; updateQuest();
    }
  });
  updateQuest();
  return {
    update(dt: number, t: number) {
      if (state.current === 'pause' || !ctx.villageRoot.visible) return;
      if (dialog && (dialog.expires <= performance.now() || player.position.distanceToSquared(dialog.spot) > 25)) closeDialog();
      for (const { id, spot, character } of npcs) {
        if (exterior() && player.position.distanceToSquared(spot) < 225) {
          character.root.rotation.y = Math.atan2(player.position.x - spot.x, player.position.z - spot.z);
        }
        character.animate(state.dialog === id ? 'talk' : 'idle', t); character.update?.(dt, t);
      }
      for (const { marker, pointer } of targets) if (marker.visible) {
        pointer.position.y = 2 + Math.sin(t * 3) * .22; pointer.rotation.y = t * 1.5;
      }
    },
  };
}
