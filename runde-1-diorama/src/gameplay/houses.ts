import { BoxGeometry, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import type { HouseId } from '../config/layout';
import type { Built, Ctx, GameState } from '../core/types';
import { groundHeight } from '../world';

type Room = keyof Ctx['layout']['INTERIORS'];
const activities: Record<Room, { anchor: string; label: string; message: string; color: number }> = {
  bakery: { anchor: 'oven:bakery', label: 'Backofen prüfen', message: 'Die Zimtsterne sind fertig!', color: 0xbb5c28 },
  livingroom: { anchor: 'fireplace:livingroom', label: 'Kamin anzünden', message: 'Das Feuer knistert. Wie gemütlich!', color: 0x7d3527 },
  workshop: { anchor: 'bench:workshop', label: 'Spielzeug prüfen', message: 'Alle Spielzeuge sind bereit zum Verpacken.', color: 0x31794b },
  chapel: { anchor: 'candle:chapel', label: 'Kerze entzünden', message: 'Ein warmes Licht für das Dorf.', color: 0xe7bd65 },
};

export function createHouses(ctx: Ctx, village: Built, interiors: Built, place: (p: Vector3, yaw?: number) => void) {
  const { state, events, layout, collision, interact, hud, audio } = ctx;
  const anchors = { ...village.anchors, ...interiors.anchors };
  const props = new Group(); ctx.interiorsRoot.add(interiors.root, props);
  for (const collider of interiors.colliders ?? []) collision.add(collider, 'interiors');
  // Integration (Lead, Log #018): Außen gilt das Gelände des World-Builders (Rodelhügel, Schneewehen am Rand).
  collision.setGroundFn((x, z) => {
    const mode = state.current === 'pause' ? state.previous : state.current;
    return mode === 'interior' ? layout.INTERIOR_Y : groundHeight(x, z);
  });
  let busy = false;
  function fadeMove(from: GameState, move: () => void) {
    if (busy) return;
    busy = true;
    void (async () => {
      await hud.fade(true);
      if (state.current === from) move();
      await hud.fade(false);
      busy = false;
    })();
  }
  events.on('state:change', ({ to }) => {
    if (to !== 'desk') return;
    state.data.currentHouse = null;
    for (const child of props.children) if (child instanceof Mesh) child.material.emissiveIntensity = 0;
  });
  for (const house of layout.HOUSES) {
    if (!house.walkable || !ctx.features.interiors || (house.priority === 'should' && !ctx.features.extraHouses)) continue;
    const id = house.id as HouseId & Room;
    const door = anchors[`door:${id}`], spawn = anchors[`inside:${id}`], exit = anchors[`exit:${id}`];
    if (!door || !spawn || !exit) continue;
    const inward = door.clone().sub(new Vector3(house.x, door.y, house.z)).normalize();
    const outsideYaw = Math.atan2(-inward.x, -inward.z);
    const isInside = () => state.current === 'interior' && state.data.currentHouse === id && !busy;
    interact.register({ id: `door:${id}`, position: door, radius: 2.45,
      enabled: () => state.current === 'village' && !busy, label: `${house.name} betreten`, onInteract() {
        fadeMove('village', () => {
          state.data.currentHouse = id;
          place(spawn, Math.atan2(exit.x - spawn.x, exit.z - spawn.z));
          state.go('interior');
          events.emit('door:enter', { houseId: id }); events.emit('location:change', { location: id }); audio.sfx('door');
        });
      } });
    interact.register({ id: `exit:${id}`, position: exit, radius: 1.65,
      enabled: isInside, label: 'Nach draußen', onInteract() {
        fadeMove('interior', () => {
          place(door.clone().addScaledVector(inward, .65), outsideYaw);
          state.data.currentHouse = null;
          state.go('village'); events.emit('door:exit', { houseId: id }); audio.sfx('door');
        });
      } });
    const room = layout.INTERIORS[id], activity = activities[id];
    const spot = anchors[activity.anchor] ?? new Vector3(room.x, layout.INTERIOR_Y, room.z - room.d * .32);
    anchors[activity.anchor] = spot;
    // Kleines sichtbares Bedienobjekt an den World-Ankern (reine Graybox).
    const prop = new Mesh(new BoxGeometry(1.35, .9, .8), new MeshStandardMaterial({ color: activity.color, emissive: 0xff8a30, emissiveIntensity: 0 }));
    prop.position.copy(spot); prop.position.y += .45; props.add(prop);
    interact.register({ id: activity.anchor, position: spot, radius: 1.85, enabled: isInside,
      label: activity.label, onInteract() {
        prop.material.emissiveIntensity = .55;
        state.data.flags[activity.anchor] = true;
        hud.toast(activity.message);
        audio.sfx(id === 'livingroom' ? 'fire' : 'chime');
        if (id === 'livingroom') audio.ambience('fire', .6);
      } });
  }
  return { anchors, update(dt: number, t: number) { if (ctx.interiorsRoot.visible) interiors.update?.(dt, t); } };
}
