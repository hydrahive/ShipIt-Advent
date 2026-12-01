import * as T from 'three';
import { DESK_SCALE } from '../../config/layout';
import { firePose, windowPose } from './room';
import type { CabinBuilt } from '.';

/** PMREM built from the cabin itself, in the unscaled local-meter scene. */
export function cabinEnvironment(renderer:T.WebGLRenderer,cabin:CabinBuilt) {
  const scene=new T.Scene();scene.background=new T.Color(0x080e17);
  const snapshot=cabin.root.clone();scene.add(snapshot);
  snapshot.position.copy(cabin.anchors.globeCenter).negate();
  snapshot.traverse(o=>{
    if(o instanceof T.PointLight){o.intensity/=DESK_SCALE**2; o.distance/=DESK_SCALE; o.castShadow=false;}
    if(o instanceof T.DirectionalLight) o.castShadow=false;
  });
  const models:[T.BufferGeometry,T.Vector3,number,number,number][]=[
    [new T.PlaneGeometry(windowPose.w,windowPose.h),new T.Vector3(windowPose.x,windowPose.y,windowPose.z+.03),1.25,2.1,3.8],
    [new T.IcosahedronGeometry(.15,1).scale(1,1.35,.4),firePose.clone().add(new T.Vector3(0,.15,.11)),5.2,1.6,.38],
    [new T.SphereGeometry(.014,12,8),cabin.anchors.candle.clone().add(new T.Vector3(0,.026,0)),8.7,3.4,.88],
  ];
  for(const [geo,p,r,g,b] of models){
    const light=new T.Mesh(geo,new T.MeshBasicMaterial({color:new T.Color().setRGB(r,g,b)}));light.position.copy(p);snapshot.add(light);
  }
  const baker=new T.PMREMGenerator(renderer);
  try {return baker.fromScene(scene,.009,.012,25).texture;}
  finally {baker.dispose();for(const [geo] of models)geo.dispose();}
}
