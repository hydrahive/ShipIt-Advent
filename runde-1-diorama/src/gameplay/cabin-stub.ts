import { BoxGeometry, MathUtils, Mesh, MeshBasicMaterial, PointLight, Vector3 } from 'three';
import type { Built, CabinApi, CabinTarget } from '../core/types';

/** Adapter für den alten Schreibtisch, bis buildCabin aus Auftrag 051 bereitsteht. */
export function createCabinStub(desk: Built, units: number): CabinApi & { update(dt: number): void } {
  const { root } = desk;
  const globeCenter = desk.anchors!.globeCenter;
  const anchors: CabinApi['anchors'] = {
    globeCenter, globe: globeCenter.clone(), fireplace: new Vector3(.65, 1.03, -.50),
    window: new Vector3(), candle: new Vector3(), lamp: new Vector3(),
  };
  const candleParts: typeof root[] = [], lampParts: typeof root[] = [];
  root.traverse(o => {
    const id: unknown = o.userData.interact;
    if (id === 'window' || id === 'candle' || id === 'lamp') anchors[id].copy(root.worldToLocal(o.getWorldPosition(new Vector3())));
    if (id === 'candle' || o.userData.cabinCandle || o.name === 'desk-candle-light') candleParts.push(o);
    if (o.userData.cabinLamp) lampParts.push(o);
  });
  const targets = new MeshBasicMaterial({ visible: false });
  const sizes = {
    fire: [.39, .42, .20], window: [.83, .61, .02], candle: [.09, .16, .08], lamp: [.19, .23, .19], globe: [.28, .32, .26],
  } satisfies Partial<Record<CabinTarget, [number, number, number]>>;
  const interactables = (Object.keys(sizes) as (keyof typeof sizes)[]).map(id => {
    const object = new Mesh(new BoxGeometry(...sizes[id]), targets);
    object.position.copy(id === 'fire' ? anchors.fireplace : anchors[id]);
    if (id === 'candle') object.position.y -= .035;
    object.userData.interact = id; object.name = `cabin-stub:${id}`; root.add(object);
    return object;
  });
  const glow = new PointLight(0xff943f, 0, 1.65 * units, 2);
  glow.position.copy(anchors.fireplace); root.add(glow);
  let fire = false, level = 0;
  return { root, anchors, interactables, controls: {
    setFire(on) { fire = on; },
    setCandle(on) { for (const object of candleParts) object.visible = on; },
    setLamp(on) { for (const object of lampParts) object.visible = on; },
    fireLevel: () => level,
  }, update(dt) {
    level = MathUtils.damp(level, +fire, 5, dt);
    glow.intensity = level * .48 * units ** 2;
  } };
}
