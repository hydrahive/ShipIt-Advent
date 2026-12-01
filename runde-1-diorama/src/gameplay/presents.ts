import { BoxGeometry, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import type { Ctx } from '../core/types';

const QUEST = 'presents';
const up = new Vector3(0, 1, 0);

export function createPresents(ctx: Ctx, anchors: Record<string, Vector3>) {
  const { state, events, layout, villageRoot, hud, audio, interact } = ctx;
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
  data.presentsTotal = questAvailable ? targets.length : 0;
  function updateQuest() {
    const done = data.presentsTotal > 0 && data.presents === data.presentsTotal;
    hud.setCounters(data);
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
          hud.toast('Geschafft! Alle fünf Geschenke sind verteilt. Frohe Weihnachten!', 6500);
          events.emit('finale:start', {});
        } else hud.toast(`Geschenk abgelegt: ${house.name}`);
        updateQuest();
      } });
  }
  events.on('dialog:open', ({ npcId }) => {
    if (npcId !== 'elf' || !questAvailable || active()) return;
    data.flags[QUEST] = true;
    updateQuest();
  });
  events.on('state:change', ({ to }) => {
    if (to === 'desk') {
      delivered.clear(); data.presents = 0; delete data.flags[QUEST]; updateQuest();
    }
  });
  updateQuest();
  return {
    update(_dt: number, t: number) {
      if (state.current === 'pause' || !ctx.villageRoot.visible) return;
      for (const { marker, pointer } of targets) if (marker.visible) {
        pointer.position.y = 2 + Math.sin(t * 3) * .22; pointer.rotation.y = t * 1.5;
      }
    },
  };
}
