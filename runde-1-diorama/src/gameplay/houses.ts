import { BoxGeometry, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import type { HouseId } from '../config/layout';
import type { Built, Ctx, GameState } from '../core/types';
import { groundHeight, type buildInteriors } from '../world';

import { onIce } from './pond';
import { createSnowballs } from './snowball';
import { createStars } from './stars';
import { createVillageActions } from './village-actions';

type Room = keyof Ctx['layout']['INTERIORS'];
export function createHouses(ctx: Ctx, village: Built, interiors: ReturnType<typeof buildInteriors>, place: (p: Vector3, yaw?: number) => void) {
  const { state, events, layout, collision, interact, hud, audio } = ctx;
  const anchors = { ...village.anchors, ...interiors.anchors };
  ctx.interiorsRoot.add(interiors.root);
  const { controls } = interiors;
  const livingroom = interiors.root.getObjectByName('room:livingroom');
  const chapel = interiors.root.getObjectByName('room:chapel');
  // The chapel has no public control yet. Find the separate flame cutout over the altar.
  const altarFlames = chapel?.children.find((child) => {
    if (!(child instanceof Mesh) || !((child.material as MeshStandardMaterial).emissiveIntensity > 0)) return false;
    child.geometry.computeBoundingBox();
    const bounds = child.geometry.boundingBox;
    return bounds && bounds.min.y > 1.4 && bounds.max.y < 2.4 && bounds.min.z > -7 && bounds.max.z < -6;
  });
  if (altarFlames) altarFlames.name = 'chapel-flames';
  const gift = new Group();
  const tree = anchors['tree:livingroom'];
  if (livingroom && tree) {
    for (const [w, h, d, y, color] of [[.42, .34, .37, .17, 0xb93f50], [.09, .35, .375, .17, 0xffc553], [.425, .35, .085, .17, 0xffc553]]) {
      const part = new Mesh(new BoxGeometry(w, h, d), new MeshStandardMaterial({ color }));
      part.position.y = y; gift.add(part);
    }
    gift.name = 'gift:livingroom';
    gift.position.copy(tree).sub(livingroom.position);
    gift.rotation.y = .3;
    livingroom.add(gift);
    anchors['gift:livingroom'] = tree.clone().add(new Vector3(-1, 0, -.55));
  }
  for (const collider of interiors.colliders ?? []) collision.add(collider, 'interiors');
  // Integration (Lead, Log #018): Außen gilt das Gelände des World-Builders (Rodelhügel, Schneewehen am Rand).
  collision.setGroundFn((x, z) => {
    const mode = state.current === 'pause' ? state.previous : state.current;
    return mode === 'interior' ? layout.INTERIOR_Y : onIce(ctx, x, z) ? Math.max(.135, groundHeight(x, z)) : groundHeight(x, z);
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
  function resetRoomProps() {
    controls.setFire(false); controls.setTreeLights(false);
    gift.visible = false;
    if (altarFlames) altarFlames.visible = false;
  }
  resetRoomProps();
  events.on('quality:change', ({ level }) => controls.setQuality(level));
  events.on('state:change', ({ to, from }) => {
    if (to === 'interior') controls.setActiveRoom(state.data.currentHouse as Room);
    else if (to !== 'pause' && (from === 'interior' || from === 'pause' || to === 'desk')) controls.setActiveRoom(null);
    if (to !== 'desk') return;
    state.data.currentHouse = null;
    resetRoomProps();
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
          if (id === 'livingroom') {
            if (state.data.flags['fireplace:livingroom']) audio.ambience('fire', .6);
            if (ctx.features.music && state.data.flags['gramophone:livingroom']) audio.music('gramophone');
          }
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
    function action(key: string, label: string | (() => string), onInteract: () => void, available = () => true) {
      const point = `${key}:${id}`, position = anchors[point];
      if (position) interact.register({ id: point, position, radius: 1.8,
        enabled: () => isInside() && available(), label, onInteract });
    }
    const active = (key: string) => state.data.flags[`${key}:${id}`] === true;
    function mark(key: string, message: string, on = true) {
      state.data.flags[`${key}:${id}`] = on;
      hud.toast(message);
    }
    if (id === 'livingroom') {
      action('fireplace', () => active('fireplace') ? 'Kamin löschen' : 'Kamin anzünden', () => {
        const on = !active('fireplace');
        controls.setFire(on); audio.ambience(on ? 'fire' : 'none', on ? .6 : 0);
        audio.sfx(on ? 'fire' : 'click');
        mark('fireplace', on ? 'Das Feuer knistert. Wie gemütlich!' : 'Das Kaminfeuer ist aus.', on);
      });
      action('tree', () => active('tree') ? 'Baumkerzen löschen' : 'Baumkerzen anzünden', () => {
        const on = !active('tree'); controls.setTreeLights(on); audio.sfx('chime');
        mark('tree', on ? 'Die Baumkerzen leuchten.' : 'Die Baumkerzen sind aus.', on);
      });
      action('stocking', 'Strumpf füllen', () => {
        mark('stocking', 'Der Strumpf ist gefüllt.'); audio.sfx('present');
      }, () => !active('stocking'));
      action('gift', 'Geschenk unter den Baum legen', () => {
        gift.visible = true; mark('gift', 'Ein Päckchen liegt unter dem Baum.'); audio.sfx('present');
      }, () => !active('gift'));
      action('gramophone', () => active('gramophone') ? 'Grammophon abstellen' : 'Grammophon aufziehen', () => {
        const on = !active('gramophone');
        if (ctx.features.music) audio.music(on ? 'gramophone' : id);
        audio.sfx('click'); mark('gramophone', on ? 'Das Grammophon spielt.' : 'Das Grammophon ist still.', on);
      });
    } else if (id === 'bakery') {
      action('oven', 'Backofen prüfen', () => { mark('oven', 'Die Zimtsterne sind fertig!'); audio.sfx('chime'); });
    } else if (id === 'workshop') {
      action('bench', 'Spielzeug an der Werkbank prüfen', () => {
        mark('bench', 'Alle Spielzeuge sind bereit zum Verpacken.'); audio.sfx('chime');
      });
    } else {
      action('candle', () => active('candle') ? 'Kerzen löschen' : 'Kerzen entzünden', () => {
        const on = !active('candle');
        if (altarFlames) altarFlames.visible = on;
        mark('candle', on ? 'Ein warmes Licht für das Dorf.' : 'Die Altarkerzen sind aus.', on); audio.sfx('chime');
      });
    }
  }
  const snowballs = createSnowballs(ctx, anchors);
  const villageActions = createVillageActions(ctx, village, anchors);
  const stars = createStars(ctx, anchors);
  return { anchors, lateUpdate(dt: number, t: number) { villageActions.update(dt); stars.update(t); }, update(dt: number, t: number) {
    if (ctx.interiorsRoot.visible) interiors.update?.(dt, t);
    snowballs.update(dt);
  } };
}
