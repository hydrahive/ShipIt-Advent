import { opaqueCabinDepth } from './shadowDepth';
import { fireVisual } from './fire';
import * as T from 'three';
import type { Quality } from '../../core/types';
import { DESK_SCALE } from '../../config/layout';
import { seed } from '../craft';
import type { buildCabinDesk } from '../desk';
import { firePose, treePose, windowPose } from './room';

export function cabinLights(root: T.Group, fixtures: ReturnType<typeof buildCabinDesk>, quality: Quality) {
  const fire = new T.PointLight(0xff8c42,0,2.25*DESK_SCALE,2);
  fire.name='cabin-fire-light'; fire.position.copy(firePose).add(new T.Vector3(0,.035,.15)); root.add(fire);
  // Approximate the diffuse reflection of the visible fire at the hearth and
  // ceiling. No unmotivated ambient boost or more shadow maps on Mittel.
  const bounce = new T.PointLight(0xffbb83,0,5.1*DESK_SCALE,2);
  bounce.name='cabin-fire-ceiling-bounce'; bounce.position.set(.66,1.94,.04); root.add(bounce);
  const hearthBounce = new T.PointLight(0xffb57e,0,4.0*DESK_SCALE,2);
  hearthBounce.name='cabin-fire-floor-bounce'; hearthBounce.position.set(.83,.27,-.28); root.add(hearthBounce);
  const spot = new T.SpotLight(0xff9f65,0,4.6*DESK_SCALE,1.05,.48,2);
  spot.name='cabin-fire-spot';spot.position.copy(fire.position);
  spot.target.position.set(.03,.94,1.07);root.add(spot,spot.target);
  spot.shadow.camera.near=.10*DESK_SCALE;spot.shadow.camera.far=3.8*DESK_SCALE;
  const moon = new T.DirectionalLight(0x83baff,5.8);
  moon.name='cabin-window-moon';
  // Project the centre of the physical cross just behind the right-hand cup,
  // not onto the front edge of the tabletop and onwards into the seating area.
  const cross = new T.Vector3(windowPose.x, windowPose.y, windowPose.z + .11);
  const tableFootprint = new T.Vector3(.46, .775, -.10);
  moon.target.position.copy(tableFootprint);
  moon.position.copy(cross).addScaledVector(tableFootprint.clone().sub(cross), -3);

  root.add(moon, moon.target);
  // Diffuse bounce from the lit wooden reveal and floor. Direct moon still
  // traverses the actual aperture and its opaque timber cross.
  const moonBounce = new T.PointLight(0x8dbdff,1.42*DESK_SCALE**2,4.4*DESK_SCALE,2);
  moonBounce.position.set(windowPose.x+.48,1.57,windowPose.z+.74);
  root.add(moonBounce);
  // Secondary, cool reflection off the floor near the window. It lifts the
  // near-field under the furniture rather than flattening the whole room.
  const floorBounce = new T.PointLight(0x9dc6ff,0,2.1*DESK_SCALE,2);
  floorBounce.name='cabin-moon-floor-bounce';
  floorBounce.position.set(.13,.21,.24);
  root.add(floorBounce);
  Object.assign(moon.shadow.camera,{ left:-1.10*DESK_SCALE,right:1.10*DESK_SCALE,
    top:1.03*DESK_SCALE,bottom:-1.03*DESK_SCALE,near:.1*DESK_SCALE,far:4.7*DESK_SCALE });
  moon.shadow.camera.updateProjectionMatrix();
  const string=new T.PointLight(0xffcd85,.018*DESK_SCALE**2,1.25*DESK_SCALE,2);
  string.position.copy(treePose).y=1.04; string.name='cabin-string-bounce'; root.add(string);
  const mantel = new T.PointLight(0xffc28a,.038*DESK_SCALE**2,.72*DESK_SCALE,2);
  mantel.name='cabin-garland-bounce'; mantel.position.set(firePose.x,.98,firePose.z+.28);root.add(mantel);
  // The three striped rectangles are the knitted stocking cuffs, not lights.
  // Suppress their grazing sheen and the cool diffuse hotspot on the cuff bands
  // without affecting the armchair or changing the room builder's geometry.
  const textile = root.getObjectByName('cabin-textiles');
  if (textile instanceof T.Mesh) {
    const {position,color}=textile.geometry.attributes;
    for(let i=0;i<position.count;i++) {
      if(Math.abs(position.getX(i)-firePose.x)<.70 && position.getY(i)>.85 &&
        position.getY(i)<.91 && position.getZ(i)<-.26 && position.getZ(i)>-.43) {
        color.setXYZ(i,color.getX(i)*.67,color.getY(i)*.48,color.getZ(i)*.34);
      }
    }
    color.needsUpdate=true;
  }
  fixtures.spark.distance=.37*DESK_SCALE;
  const lampPool=new T.SpotLight(0xffcc92,0,.68*DESK_SCALE,.82,.59,2);
  lampPool.position.copy(fixtures.warm.position);
  lampPool.target.position.copy(fixtures.warm.position).setY(.765).add(new T.Vector3(.05,0,.028));
  lampPool.name='cabin-lamp-downlight';root.add(lampPool,lampPool.target);
  const lamps=[fire,fixtures.spark,fixtures.warm];
  for(const light of lamps){ light.shadow.camera.near=.04*DESK_SCALE; light.shadow.camera.far=light===fire?1.55*DESK_SCALE:.75*DESK_SCALE; }
  // Cabin fixtures illuminate room blockers, not the playable miniature
  // inside the glass. Layer 0 remains unchanged for all color passes.
  const cabinCasters = 1;
  for(const light of [moon,spot,...lamps]) {
    light.shadow.camera.layers.set(cabinCasters);
    light.shadow.camera.name = light.name || 'cabin-fixture';
    light.shadow.normalBias=.0018*DESK_SCALE; light.shadow.bias=-.00015;
    light.shadow.autoUpdate=false; light.shadow.needsUpdate=true;
  }
  // Large batched static blockers and the original solid wood pedestal only.
  for(const name of ['cabin-timber','cabin-masonry','cabin-textiles']) {
    const o=root.getObjectByName(name); if(o) { o.castShadow=true; o.layers.enable(cabinCasters); }
  }
  const timberCaster = root.getObjectByName('cabin-timber');
  if (timberCaster instanceof T.Mesh) opaqueCabinDepth(timberCaster);
  root.getObjectByName('walnut-pedestal')?.layers.enable(cabinCasters);
  moon.shadow.normalBias=.00018*DESK_SCALE;
  moon.shadow.bias=-.000065;
  moon.shadow.radius=1;
  // The actual frame and cross share cabin-timber; no second caster geometry.
  // The desk's first PBR receiver is the tabletop/legs batch (see table()).
  const tabletop = root.getObjectByName('cabin-desk')?.children.find(o =>
    o instanceof T.Mesh && o.material instanceof T.MeshPhysicalMaterial && o.receiveShadow);
  if (tabletop instanceof T.Mesh && tabletop.material instanceof T.MeshPhysicalMaterial) {
    tabletop.material.roughness=1;
    tabletop.material.clearcoat=0;
    tabletop.material.envMapIntensity=.21;
    tabletop.material.specularIntensity=.47;
  }
  function setQuality(q: Quality) {
    for (const [light,on,size] of [[fire,q==='high',1024],[spot,q!=='low',q==='high'?1024:512],[moon,q!=='low',2048],
      [fixtures.spark,q==='high',512],[fixtures.warm,q==='high',512]] as const) {
      light.castShadow=on;
      if(light.shadow.mapSize.x!==size){light.shadow.map?.dispose();light.shadow.map=null;light.shadow.mapSize.setScalar(size);}
      light.shadow.needsUpdate=true;
    }
  }
  setQuality(quality);
  const bulbMaterial=fixtures.bulb.material;
  if (bulbMaterial instanceof T.MeshBasicMaterial) bulbMaterial.color.setRGB(2.4,1.8,.93);
  const updateFire=fireVisual(root);
  let shadowTick=-1, lastOff=-100;
  const rng=seed(9102), n=24, pos=new Float32Array(n*3);
  const seeds=Array.from({length:n},()=>[rng(),rng(),rng()]);
  const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
  const embers=new T.Points(geo,new T.PointsMaterial({color:0xff9f50,size:.008*DESK_SCALE,transparent:true,opacity:.73,depthWrite:false}));
  embers.frustumCulled=false; embers.name='cabin-fire-embers';root.add(embers);
  let time=0;
  let fireGoal=1,candleGoal=1,lampGoal=1, f=1,c=1,l=1;
  const step=(v:number,target:number,dt:number)=>T.MathUtils.lerp(v,target,1-Math.exp(-dt*2.7));
  return { setQuality, controls:{setFire(on:boolean){if(!on && fireGoal) lastOff = time; fireGoal=Number(on);},setCandle(on:boolean){candleGoal=Number(on);},
    setLamp(on:boolean){lampGoal=Number(on);},fireLevel:()=>f}, update(dt:number,t:number){
    time=t; f=step(f,fireGoal,dt);c=step(c,candleGoal,dt);l=step(l,lampGoal,dt);
    updateFire(f,t,t-lastOff);
    const flicker=1+.09*Math.sin(t*7.1)+.07*Math.sin(t*13.9)+.035*Math.sin(t*22.2);
    fire.intensity=2.15*DESK_SCALE**2*f*flicker;
    spot.intensity=1.47*DESK_SCALE**2*f*flicker;
    spot.position.x=firePose.x+.043*Math.sin(t*7.7);
    spot.position.y=firePose.y+.072+.027*Math.sin(t*13.8);
    if(f>.025 && shadowTick!==Math.floor(t*8)) {
      spot.shadow.needsUpdate=spot.castShadow;
      // Cube map is only baked on high/quality changes; the spot makes the live shadow.
      shadowTick=Math.floor(t*8);
    }
    moonBounce.intensity=(1.42+.60*(1-f))*DESK_SCALE**2;
    floorBounce.intensity=.105*DESK_SCALE**2*(1-f);
    bounce.intensity=2.6*DESK_SCALE**2*f*(.65+.35*flicker);
    hearthBounce.intensity=.93*DESK_SCALE**2*f*(.80+.20*flicker);
    fire.color.setRGB(1,.27+.08*flicker,.075+.025*flicker);
    embers.visible=f>.018;
    for(let i=0;i<n;i++){
      const [x,y,z]=seeds[i],p=(y+t*(.31+z*.72))%1;
      pos[i*3]=firePose.x+(x-.5)*(.36+.24*p)+.044*Math.sin(t+i);
      pos[i*3+1]=.24+p*.66;pos[i*3+2]=firePose.z+.18+(z-.5)*.21;
    }
    geo.attributes.position.needsUpdate=true;embers.material.opacity=f*.69;
    fixtures.spark.intensity*=c*.825;fixtures.flame.visible=fixtures.core.visible=c>.025;
    fixtures.flame.scale.y *= .47 + .53*c;
    fixtures.flame.material.uniforms.glow.value = c;
    if (fixtures.core.material instanceof T.MeshBasicMaterial) fixtures.core.material.color.setRGB(.85*c,.16*c,.025*c);
    fixtures.warm.intensity=.058*DESK_SCALE**2*l;lampPool.intensity=.112*DESK_SCALE**2*l;fixtures.bulb.visible=l>.025;fixtures.shadeMaterial.emissiveIntensity=.20*l;
  }};
}
