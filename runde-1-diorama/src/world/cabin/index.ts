import { isolateCabinSpruceMaterials } from '../spruce';
import { cabinWindow } from './window';
import { cabinLights } from './lights';
import * as T from 'three';
import type { Built, CabinApi, Quality } from '../../core/types';
import { buildCabinDesk } from '../desk';
import { cabinRoom, firePose, windowPose } from './room';

export type CabinAction = 'fire' | 'window' | 'candle' | 'lamp' | 'globe' | 'cocoa';
export type CabinControls = CabinApi['controls'];
export interface CabinBuilt extends Built {
  root: T.Group;
  anchors: Record<'globeCenter' | 'fireplace' | 'window' | 'candle' | 'lamp' | 'globe' | 'cocoa', T.Vector3>;
  interactables: T.Object3D[];
  controls: CabinControls;
  setQuality(q: Quality): void;
}

/** Echte Meter relativ zu root; Trefferobjekte bleiben unabhängig vom LOD. */
export function buildCabin(_q: Quality): CabinBuilt {
  const root = new T.Group(); root.name='cabin'; cabinRoom(root);
  const fixtures = buildCabinDesk(root);
  const globe = fixtures.globeCenter;
  const anchors = { globeCenter: globe, globe: globe.clone(), fireplace: firePose.clone(),
    window: new T.Vector3(windowPose.x,windowPose.y,windowPose.z+.13), candle:new T.Vector3(.211,.861,.051),
    lamp:fixtures.lampAnchor, cocoa:fixtures.cocoa };
  const hits: [CabinAction, T.Vector3, [number,number,number]][] = [
    ['cocoa', anchors.cocoa.clone().add(new T.Vector3(0,-.04,0)), [.087,.102,.087]],
    ['fire',anchors.fireplace,[.73,.65,.38]], ['window',anchors.window,[1.06,.83,.08]], ['candle',anchors.candle,[.077,.16,.075]],
    ['lamp',anchors.lamp,[.18,.27,.18]], ['globe',anchors.globe,[.29,.29,.29]],
  ];
  const invisible = new T.MeshBasicMaterial({ visible:false });
  const interactables = hits.map(([action,at,size])=>{
    const mesh=new T.Mesh(new T.BoxGeometry(...size),invisible);
    mesh.position.copy(at); mesh.name=`cabin-hit:${action}`; mesh.userData.interact=action; root.add(mesh); return mesh;
  });
  const lighting=cabinLights(root,fixtures,_q);
  const weather=cabinWindow(root);
  isolateCabinSpruceMaterials(root);
  const result:CabinBuilt = {root,anchors,interactables,controls:{...lighting.controls, marshmallow:fixtures.marshmallow},setQuality:lighting.setQuality,
    update(dt,t){fixtures.update(t);fixtures.marshmallow.update(dt,t);lighting.update(dt,t);weather(t);}};
  result.update?.(0,0);
  return result;
}
