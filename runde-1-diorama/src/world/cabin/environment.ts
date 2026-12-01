import * as T from 'three';
import { DESK_SCALE } from '../../config/layout';
import type { CabinBuilt } from '.';

/** PMREM built from the cabin itself, in the unscaled local-meter scene. */
export function cabinEnvironment(renderer:T.WebGLRenderer,cabin:CabinBuilt) {
  const scene=new T.Scene();scene.background=new T.Color(0x080e17);
  const snapshot=cabin.root.clone();scene.add(snapshot);
  snapshot.position.copy(cabin.anchors.globeCenter).negate();
  snapshot.traverse(o=>{
    if(o instanceof T.PointLight){o.intensity/=DESK_SCALE**2; o.distance/=DESK_SCALE; o.castShadow=false;}
    if(o instanceof T.DirectionalLight) o.castShadow=false;
    if(o instanceof T.SpotLight){o.intensity/=DESK_SCALE**2; o.distance/=DESK_SCALE; o.castShadow=false;}
  });
  // A static reflection capture must not keep the hearth lit after switching off.
  // Dynamic warm highlights still come from the practical lights in the live scene.
  snapshot.traverse(o=>{
    if (/^cabin-(fire|flame|glow|coal)/.test(o.name)) o.visible=false;
    if (o instanceof T.Light && !o.name.startsWith('cabin-window-moon')) o.intensity *= .34;
  });
  const baker=new T.PMREMGenerator(renderer);
  try {return baker.fromScene(scene,.009,.012,25,{size:128}).texture;}
  finally {baker.dispose();}
}
