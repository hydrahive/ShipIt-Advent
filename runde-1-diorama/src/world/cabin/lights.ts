import * as T from 'three';
import type { Quality } from '../../core/types';
import { DESK_SCALE } from '../../config/layout';
import { ball, part, seed } from '../craft';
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
  const moon = new T.DirectionalLight(0x9ec9ff,1.18);
  moon.name='cabin-window-moon'; moon.position.set(windowPose.x-.43,2.15,windowPose.z-2.1);
  moon.target.position.set(windowPose.x+.29,.87,windowPose.z+1.32);
  root.add(moon, moon.target);
  Object.assign(moon.shadow.camera,{ left:-1.55*DESK_SCALE,right:1.55*DESK_SCALE,
    top:1.4*DESK_SCALE,bottom:-1.4*DESK_SCALE,near:.1*DESK_SCALE,far:4.7*DESK_SCALE });
  moon.shadow.camera.updateProjectionMatrix();
  const string=new T.PointLight(0xffcd85,.018*DESK_SCALE**2,1.25*DESK_SCALE,2);
  string.position.copy(treePose).y=1.04; string.name='cabin-string-bounce'; root.add(string);
  const lamps=[fire,fixtures.spark,fixtures.warm];
  for(const light of lamps){ light.shadow.camera.near=.04*DESK_SCALE; light.shadow.camera.far=light===fire?1.55*DESK_SCALE:.75*DESK_SCALE; }
  for(const light of [moon,...lamps]) {
    light.shadow.normalBias=.0018*DESK_SCALE; light.shadow.bias=-.00015;
    light.shadow.autoUpdate=false; light.shadow.needsUpdate=true;
  }
  // Large batched static blockers and the original solid wood pedestal only.
  for(const name of ['cabin-timber','cabin-masonry','cabin-textiles']) {
    const o=root.getObjectByName(name); if(o) o.castShadow=true;
  }
  function setQuality(q: Quality) {
    for (const [light,on,size] of [[fire,q!=='low',q==='high'?1024:512],[moon,q!=='low',1024],
      [fixtures.spark,q==='high',512],[fixtures.warm,q==='high',512]] as const) {
      light.castShadow=on;
      if(light.shadow.mapSize.x!==size){light.shadow.map?.dispose();light.shadow.map=null;light.shadow.mapSize.setScalar(size);}
      light.shadow.needsUpdate=true;
    }
  }
  setQuality(quality);
  const intensity={value:1}, clock={value:0};
  const flameMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{intensity,clock},
    vertexShader:`varying vec2 fireUV;void main(){fireUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 fireUV; uniform float intensity,clock;
      float tongue(vec2 p,float a,float k){
        float shape=p.x-a-sin(p.y*6.+clock*k)*p.y*.16;
        return 1.-smoothstep(.035,.49,length(vec2(shape*(1.+p.y*2.),p.y*(1.15+.18*sin(clock*k)))));
      }
      void main(){ vec2 p=vec2(fireUV.x-.5,fireUV.y);
        float g=max(tongue(p,.01,2.4),max(tongue(p-vec2(0.,-.06),-.18,3.8)*.89,tongue(p,.17,3.1)*.86));
        g*=smoothstep(.015,.09,p.y);
        vec3 col=mix(vec3(2.4,.13,.014),vec3(3.2,1.18,.21),smoothstep(.15,.80,g));
        gl_FragColor=vec4(col,g*intensity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const flame=part(root,new T.PlaneGeometry(.66,.65),flameMat,firePose.x,.48,firePose.z+.09); flame.name='cabin-flame';
  const glowMat=new T.MeshBasicMaterial({color:0xff6a20,transparent:true,opacity:.8,depthWrite:false});
  const glow=part(root,ball(1).scale(.25,.029,.16),glowMat,firePose.x,.185,firePose.z+.11); glow.name='cabin-glow';
  const rng=seed(9102), n=24, pos=new Float32Array(n*3);
  const seeds=Array.from({length:n},()=>[rng(),rng(),rng()]);
  const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
  const embers=new T.Points(geo,new T.PointsMaterial({color:0xff9f50,size:.008*DESK_SCALE,transparent:true,opacity:.73,depthWrite:false}));
  embers.frustumCulled=false; embers.name='cabin-fire-embers';root.add(embers);
  let fireGoal=1,candleGoal=1,lampGoal=1, f=1,c=1,l=1;
  const step=(v:number,target:number,dt:number)=>T.MathUtils.lerp(v,target,1-Math.exp(-dt*2.7));
  return { setQuality, controls:{setFire(on:boolean){fireGoal=Number(on);},setCandle(on:boolean){candleGoal=Number(on);},
    setLamp(on:boolean){lampGoal=Number(on);},fireLevel:()=>f}, update(dt:number,t:number){
    f=step(f,fireGoal,dt);c=step(c,candleGoal,dt);l=step(l,lampGoal,dt);
    clock.value=t; intensity.value=f;
    const flicker=1+.09*Math.sin(t*7.1)+.07*Math.sin(t*13.9)+.035*Math.sin(t*22.2);
    fire.intensity=.93*DESK_SCALE**2*f*flicker;
    bounce.intensity=2.6*DESK_SCALE**2*f*(.65+.35*flicker);
    hearthBounce.intensity=1.35*DESK_SCALE**2*f*(.80+.20*flicker);
    fire.color.setRGB(1,.27+.08*flicker,.075+.025*flicker);
    flame.visible=glow.visible=embers.visible=f>.018;glowMat.opacity=.82*f;
    for(let i=0;i<n;i++){
      const [x,y,z]=seeds[i],p=(y+t*(.31+z*.72))%1;
      pos[i*3]=firePose.x+(x-.5)*(.36+.24*p)+.044*Math.sin(t+i);
      pos[i*3+1]=.24+p*.66;pos[i*3+2]=firePose.z+.18+(z-.5)*.21;
    }
    geo.attributes.position.needsUpdate=true;embers.material.opacity=f*.69;
    fixtures.spark.intensity*=c;fixtures.flame.visible=fixtures.core.visible=c>.025;
    fixtures.flame.scale.multiplyScalar(.47+.53*c);
    fixtures.warm.intensity=.21*DESK_SCALE**2*l;fixtures.bulb.visible=l>.025;fixtures.shadeMaterial.emissiveIntensity=.20*l;
  }};
}
