import * as T from 'three';
import type { Built, Quality } from '../../core/types';
import { cabinRoom, firePose, windowPose } from './room';

export type CabinAction = 'fire' | 'window' | 'candle' | 'lamp' | 'globe';
export interface CabinControls {
  setFire(on: boolean): void;
  setCandle(on: boolean): void;
  setLamp(on: boolean): void;
  fireLevel(): number;
}
export interface CabinBuilt extends Built {
  root: T.Group;
  anchors: Record<'globeCenter' | 'fireplace' | 'window' | 'candle' | 'lamp' | 'globe' | 'cocoa', T.Vector3>;
  interactables: T.Object3D[];
  controls: CabinControls;
}

/** Echte Meter relativ zu root; Trefferobjekte bleiben unabhängig vom LOD. */
export function buildCabin(_q: Quality): CabinBuilt {
  const root = new T.Group(); root.name='cabin'; cabinRoom(root);
  const globe = new T.Vector3(0,.995,0);
  const anchors = { globeCenter: globe, globe: globe.clone(), fireplace: firePose.clone(),
    window: new T.Vector3(windowPose.x,windowPose.y,windowPose.z+.13), candle:new T.Vector3(.211,.861,.051),
    lamp:new T.Vector3(-.267,1.01,-.133), cocoa:new T.Vector3(.283,.875,.154) };
  const hits: [CabinAction, T.Vector3, [number,number,number]][] = [
    ['fire',anchors.fireplace,[.73,.65,.38]], ['window',anchors.window,[1.06,.83,.08]], ['candle',anchors.candle,[.077,.16,.075]],
    ['lamp',anchors.lamp,[.18,.27,.18]], ['globe',anchors.globe,[.29,.29,.29]],
  ];
  const invisible = new T.MeshBasicMaterial({ visible:false });
  const interactables = hits.map(([action,at,size])=>{
    const mesh=new T.Mesh(new T.BoxGeometry(...size),invisible);
    mesh.position.copy(at); mesh.name=`cabin-hit:${action}`; mesh.userData.interact=action; root.add(mesh); return mesh;
  });
  let fire=1;
  const controls: CabinControls = {setFire(on){fire=Number(on);},setCandle(){},setLamp(){},fireLevel:()=>fire};
  return {root,anchors,interactables,controls};
}
