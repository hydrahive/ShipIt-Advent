import { ExtrudeGeometry, Mesh, MeshStandardMaterial, Shape, Vector3 } from 'three';
import type { Ctx } from '../core/types';

type Room = keyof Ctx['layout']['INTERIORS'];

export function createStars(ctx: Ctx, anchors: Record<string, Vector3>) {
  const { features, state, layout, villageRoot, interiorsRoot, hud, audio, events, interact, collision, player } = ctx;
  if (!features.stars) return { update(_t: number) {} };
  const { SLED_HILL, POND, FOREST, STABLE, PLAZA, SNOWMAN, HOUSES } = layout;
  const shape = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .18 : .39;
    if (!i) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  shape.closePath();
  const geometry = new ExtrudeGeometry(shape, { depth: .09, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 1 });
  geometry.translate(0, 0, -.045);
  const material = new MeshStandardMaterial({ color: 0xffc951, emissive: 0xe9a530, emissiveIntensity: .8, metalness: .48, roughness: .38 });
  const stars: { id: string; spot: Vector3; mesh: Mesh; room?: Room; available: () => boolean; collected: boolean }[] = [];
  const ground = (x: number, z: number) => new Vector3(x, collision.groundHeight(x, z), z);
  const playerCenter = new Vector3();
  function collect(star: typeof stars[number]) {
    if (!star.available()) return;
    star.collected = true; star.mesh.visible = false;
    state.data.stars++;
    hud.setCounters(state.data); audio.sfx('star', { at: star.mesh.position });
    const { stars: count, starsTotal: total } = state.data;
    hud.toast(count === total ? 'Alle zwölf Sterne gefunden!' : `Goldstern gefunden · ${count}/${total}`);
    events.emit('star:collected', { id: star.id, count, total });
  }
  function add(name: string, spot: Vector3, room?: Room, roof = false) {
    const id = `star:${name}`;
    const mesh = new Mesh(geometry, material); mesh.name = id;
    (room ? interiorsRoot : villageRoot).add(mesh);
    anchors[id] = spot;
    const star = { id, spot, mesh, room, collected: false, available: () => !star.collected && (room
      ? state.current === 'interior' && state.data.currentHouse === room
      : roof ? state.current === 'sleigh' : state.current === 'village') };
    stars.push(star);
    // In the air the E action is reserved for landing; the roof star is flown through.
    if (!roof) interact.register({ id, position: spot, radius: 1.65, enabled: star.available,
      label: 'Goldstern einsammeln', onInteract: () => collect(star) });
  }
  add('hill', ground(SLED_HILL.x + 2.8, SLED_HILL.z + .8));
  add('stable', ground(STABLE.x + 5.5, STABLE.z + 1.8));
  add('pond', ground(POND.x + POND.radius - .8, POND.z));
  add('forest', ground(FOREST.x - 4.3, FOREST.z + 4.8));
  const roof = anchors['chimney:house5'];
  if (roof && features.sleigh) add('roof', roof.clone().add(new Vector3(0, .35, 0)), undefined, true);
  else add('roof', ground(STABLE.x - 8, STABLE.z - 6));
  add('plaza', ground(PLAZA.x - 5.9, PLAZA.z - 4.4));
  add('snowman', ground(SNOWMAN.x + 5, SNOWMAN.z - 1.8));
  add('edge', ground(-39, 12));
  const rooms = Object.keys(layout.INTERIORS) as Room[];
  for (const [i, room] of rooms.entries()) {
    const inside = anchors[`inside:${room}`];
    const spec = HOUSES.find((house) => house.id === room)!;
    if (features.interiors && inside && (spec.priority === 'must' || features.extraHouses)) {
      add(room, inside.clone().add(new Vector3(i % 2 ? -2.6 : 2.6, 0, room === 'chapel' ? -.8 : .25)), room);
    } else {
      const door = anchors[`door:${room}`];
      add(room, ground(door.x + Math.sign(door.z || 1) * 3, door.z - Math.sign(door.x || 1) * 3));
    }
  }
  state.data.starsTotal = stars.length;
  events.on('state:change', ({ to }) => {
    if (to !== 'desk') return;
    for (const star of stars) star.collected = false;
    state.data.stars = 0; hud.setCounters(state.data);
  });
  function pose(t: number) {
    for (const star of stars) {
      star.mesh.visible = !star.collected && (!star.room || (state.data.currentHouse === star.room && (state.current === 'interior' ||
        (state.current === 'pause' && state.previous === 'interior'))));
      if (!star.mesh.visible) continue;
      star.mesh.rotation.y = t * 1.65;
      star.mesh.position.copy(star.spot); star.mesh.position.y += .88 + Math.sin(t * 3 + star.spot.x) * .15;
    }
  }
  pose(0);
  return { update(t: number) {
    pose(t);
    playerCenter.copy(player.position); playerCenter.y += .85;
    for (const star of stars) if (star.available() && star.mesh.position.distanceToSquared(playerCenter) <= (state.current === 'sleigh' ? 1.75 : .75) ** 2) collect(star);
  } };
}
