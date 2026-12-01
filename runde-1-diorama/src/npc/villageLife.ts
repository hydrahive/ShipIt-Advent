import * as T from 'three';
import type { Ctx } from '../core/types';
import { VILLAGE_LIFE_PATHS as PATHS, SLED_HILL } from '../config/layout';
import { attachWorldModel, type WorldModel } from '../world/models';
import { bindFigureMotion } from '../world/figure-motion';
import { box, Cutouts, cylinder } from '../world/craft';
import { buildCharacter } from '../world/character';
import { lifeMiniature } from './lifeMiniature';
import { createBehavior } from './behavior';

type Kind = 'walker' | 'roe' | 'reindeer' | 'carriage' | 'sledder';
type Actor = { kind: Kind; root: T.Group; tint: number; mini?: boolean; update(dt: number, t: number): void };
type Profile = Parameters<typeof bindFigureMotion>[1];
const xyz = ([x,z]: readonly [number, number]) => new T.Vector3(x,0,z);
const palettes = [0xaa734f,0x596f99,0xb89066,0x724351,0x697550,0x976456,0xaf805e,0x5d7b79];

export function createVillageLife(ctx: Ctx, visitNpcs: (visit: (position: T.Vector3) => void) => void) {
  const { villageRoot, collision, player, state, features, audio } = ctx;
  const root = new T.Group(); root.name = 'village-life'; villageRoot.add(root);
  const detail = new T.Group(); detail.name = 'village-life-detail'; root.add(detail);
  const actors: Actor[] = [];
  const mutable = new T.Vector3(), tangent = new T.Vector3();
  function actor(kind: Kind, tint: number, fn: (root: T.Group) => Actor['update'], parent = detail, mini = false) {
    const node = new T.Group(); node.name = `life:${kind}:${actors.length}`; parent.add(node);
    const a = { kind, tint, root: node, mini, update: fn(node) }; actors.push(a); return a;
  }
  function model(id: WorldModel, parent: T.Group, profile: Profile | null, tint?: number) {
    let rig: ReturnType<typeof bindFigureMotion> | undefined;
    attachWorldModel(id,parent,g=>{
      if (profile) rig = bindFigureMotion(g,profile);
      if (tint !== undefined) g.traverse(o=>{
        if (o instanceof T.Mesh && o.material instanceof T.MeshStandardMaterial) o.material.color.setHex(tint);
      });
    });
    return (t: number, effort: number, rate=8, phase=0) => rig?.motion.set(t,effort,rate,phase);
  }
  // Positionskomponenten liegen wie der Spieler in Dorfmetern. Kinder des Gespanns
  // werden nicht doppelt gezählt; der Vorderpunkt deckt die Zugtiere als Einheit ab.
  const carriageFront = new T.Vector3(), origin = new T.Vector3();
  const active = new Set<T.Group>();
  const cone = Math.tan(T.MathUtils.degToRad(35));
  function obstacles(owner: T.Group, visit: (p: T.Vector3) => void) {
    if (state.current !== 'village' && state.current !== 'finale') return;
    visit(player.position); visitNpcs(visit);
    for (const other of actors) {
      if (other.root === owner || !active.has(other.root) || other.kind === 'reindeer') continue;
      visit(other.root.position);
      if (other.kind === 'carriage') {
        carriageFront.copy(other.root.position);
        carriageFront.x += 2.46 * Math.sin(other.root.rotation.y);
        carriageFront.z += 2.46 * Math.cos(other.root.rotation.y);
        visit(carriageFront);
      }
    }
  }
  function clearance(owner: T.Group, from: T.Vector3, hx: number, hz: number, width: number, lead = 0) {
    let distance = 2.5;
    obstacles(owner, p => {
      if (Math.abs(p.y - from.y) > 1.8) return;
      const x = p.x - from.x, z = p.z - from.z;
      const ahead = x * hx + z * hz;
      const lateral = Math.abs(x * hz - z * hx);
      const fromNose = ahead - lead;
      if (ahead > -.20 && fromNose < 2.5 && lateral < width + cone * Math.max(0, fromNose)) {
        distance = Math.min(distance, Math.max(0, fromNose));
      }
    });
    return distance;
  }
  function pace(owner: T.Group, from: T.Vector3, hx: number, hz: number, width: number, stop: number, lead = 0) {
    return T.MathUtils.smoothstep(clearance(owner, from, hx, hz, width, lead), stop, 2.5);
  }
  function walkerSteering(node: T.Group, sign: number) {
    const lateral = new T.Vector2(), candidate = new T.Vector3(), resolved = new T.Vector3();
    let side = sign;
    return (at: T.Vector3, step: T.Vector3, dt: number) => {
      if (step.lengthSq() < 1e-9) return;
      const speed = step.length(), hx = step.x / speed, hz = step.z / speed;
      const forward = pace(node, at, hx, hz, .44, .78);
      function safe(dx: number, dz: number) {
        candidate.set(at.x + dx, at.y, at.z + dz);
        resolved.copy(candidate); collision.resolve(resolved, .31, 1.5);
        if (resolved.distanceToSquared(candidate) > 1e-6) return false;
        let clear = true;
        obstacles(node, p => {
          if (Math.abs(p.y - at.y) > 1.8) return;
          const next = (p.x - candidate.x) ** 2 + (p.z - candidate.z) ** 2;
          const before = (p.x - at.x) ** 2 + (p.z - at.z) ** 2;
          if (next < .83 ** 2 && next < before) clear = false;
        });
        return clear;
      }
      if (forward < .85 && !safe(hz * side * speed, -hx * side * speed)) side = -side;
      const k = 1 - Math.exp(-7 * dt);
      lateral.x += (hz * side * (1 - forward) - lateral.x) * k;
      lateral.y += (-hx * side * (1 - forward) - lateral.y) * k;
      step.multiplyScalar(forward);
      step.x += lateral.x * speed; step.z += lateral.y * speed;
      if (!safe(step.x, step.z)) step.set(0, 0, 0);
      // Once clear the original waypoint automatically draws the walker back to the route.
    };
  }
  const ground = (p: T.Vector3) => { p.y = collision.groundHeight(p.x,p.z); };
  function prop(node: T.Group, i: number) {
    const b = new Cutouts();
    if (i===0) {
      b.add(cylinder(.15,.115,.21,10),0x926443,.29,.68,.015);
      b.add(new T.TorusGeometry(.117,.012,5,12),0xb98c5d,.29,.79,.02);
    } else if (i===1) {
      for(let j=0;j<5;j++) b.add(cylinder(.039,.042,.41,7).rotateZ(Math.PI/2),j%2?0xa57450:0x745139,0,1.0+j*.042,-.205);
      b.add(box(.054,.26,.061),0x624a3a,.075,1.08,-.24);
    } else {
      b.add(box(.123,.19,.12),0xffad59,.29,.65,0);
      b.add(cylinder(0,.108,.073,5),0x615444,.29,.772,0);
    }
    b.finish(node).name='life-prop';
  }
  if (features.npcs && features.extraNpcs) {
    PATHS.walkers.forEach((path,i)=>actor('walker',palettes[i],node=>{
      const route=path.map(xyz), start=route[i%route.length].clone();
      const id=(['baker','villager','elf','singer','child-b'] as const)[i%5];
      const move=model(id,node,id==='elf'||id==='child-b'?'human':'resident',[0xffe6ce,0xcee0ff,0xe8f2d3,0xf6d9cd][i%4]);
      const behavior=createBehavior({root:node, animate:(mode,t)=>move(t,mode==='walk'?.57:0,7.3,i*.41)}, start,
        [...route.slice(i%route.length+1),...route.slice(0,i%route.length+1)], {ambient:true,speed:.91+i%3*.16,steer:walkerSteering(node,i%2?1:-1)});
      node.scale.setScalar(.925+i*.02);
      if(i<3) prop(node,i);
      return (dt,t)=>{ behavior.update(dt,t,null,false,false); ground(node.position); };
    },detail,true));
    PATHS.deer.forEach((path,i)=>actor('roe',0x886b50,node=>{
      const route=new T.CatmullRomCurve3(path.map(xyz),true,'catmullrom',.24);
      const move=model('deer-doe',node,'quadruped'); let u=i*.31+.02;
      return (dt,t)=>{
        const flee=state.current==='village' && Math.hypot(player.position.x-node.position.x,player.position.z-node.position.z)<8;
        const grazing=!flee && Math.sin(t*.57+i*1.6)>.79;
        route.getPointAt(u,origin); ground(origin); route.getTangentAt(u,tangent);
        const factor = pace(node, origin, tangent.x, tangent.z, .40, 1.12);
        u=(u+dt*factor*(flee?.149:grazing?.004:.037))%1;
        route.getPointAt(u,node.position); route.getTangentAt(u,tangent); ground(node.position);
        node.rotation.set(grazing?.16:0,Math.atan2(tangent.x,tangent.z),0,'YXZ');
        move(t,factor*(flee?.90:grazing?0:.46),flee?11:7,i);
      };
    }));
    let carriagePace = 1;
    const carriage=actor('carriage',0x714939,node=>{
      model('horse-sleigh',node,null);
      const route=new T.CatmullRomCurve3(PATHS.carriage.map(xyz),true,'catmullrom',.24);
      const length=route.getLength(); let u=.09, bell=2.3;
      return (dt)=>{
        route.getPointAt(u,origin); ground(origin); route.getTangentAt(u,tangent);
        carriagePace = pace(node, origin, tangent.x, tangent.z, 1.15, 1.38, 2.46);
        u=(u+dt*carriagePace*2.35/length)%1; route.getPointAt(u,node.position); route.getTangentAt(u,tangent); ground(node.position);
        node.rotation.y=Math.atan2(tangent.x,tangent.z);
        if(state.current==='village' && (bell-=dt)<=0){bell=3.7; if(player.position.distanceToSquared(node.position)<34**2) audio.sfx('sleighbells',{volume:.23,at:node.position});}
      };
    },detail,true);
    for(let i=0;i<2;i++) actor('reindeer',0x8c6b53,node=>{
      node.position.set(i===0?-.67:.67,0,2.46); node.scale.setScalar(.65);
      const move=model('reindeer',node,'deer');
      return (_dt,t)=>move(t,.67*carriagePace,8,i*1.1);
    },carriage.root,true);
    const traces=new Cutouts();
    for (const sign of [-1, 1]) {
      const hitch = new T.Vector3(sign * .40, .46, .88);
      const harness = new T.Vector3(sign * .67, .79, 2.37);
      const span = harness.clone().sub(hitch);
      const orientation = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), span.clone().normalize());
      const mid = hitch.clone().lerp(harness, .5);
      traces.add(box(.026,.028,span.length()).applyQuaternion(orientation),0x593e32,mid.x,mid.y,mid.z);
    }
    traces.finish(carriage.root);
    for(let i=0;i<3;i++) actor('sledder', [0xba5237,0x536cab,0x7d8c51][i], node=>{
      const goingDown=new T.Group(); node.add(goingDown);
      const child=buildCharacter('child'); node.add(child.root);
      model('child-sled',goingDown,null,i===1?0xe1eaff:i===2?0xffe2b9:undefined);
      let clock=i*4.9;
      return (dt,t)=>{
        const forward = clock < 5.8 ? 1 : -1;
        const factor = active.has(node) ? pace(node, node.position, 0, forward, .43, 1.06) : 1;
        clock=(clock+dt*factor)%17; const down=clock<5.8;
        const u=down?(clock/5.8)**1.28:1-(clock-5.8)/11.2;
        const side=(i-1)*1.95;
        node.position.set(SLED_HILL.x+side+(down?0:1.04*Math.sin(Math.PI*u)),0,SLED_HILL.z+1.6+u*13.8);
        ground(node.position);
        node.rotation.set(down?.27*Math.sin(Math.PI*u):0,down?0:Math.PI,0,'YXZ');
        goingDown.visible=down; child.root.visible=!down; if (!down) child.animate(factor > .12 ? 'walk' : 'idle',t);
      };
    });
  }
  const distant = lifeMiniature(actors.length);
  const visibleFromDesk = actors.filter(a=>a.mini && a.kind==='walker');
  visibleFromDesk.forEach(({tint},i)=>distant.mesh.setColorAt(i,new T.Color(tint)));
  distant.mesh.count=visibleFromDesk.length;
  root.add(distant.mesh);
  const proxyPose=new T.Object3D();
  return {
    actors, root, detail,
    setDistant(far: boolean) { detail.visible=!far; distant.mesh.visible=far; },
    update(dt: number,t: number) {
      if (!villageRoot.visible || state.current==='pause') return;
      for(const a of actors) { a.update(dt,t); active.add(a.root); }
      if (distant.mesh.visible) {
        distant.clock.value=t;
        visibleFromDesk.forEach(({root:o},i)=>{
          proxyPose.position.copy(o.position); proxyPose.quaternion.copy(o.quaternion);
          proxyPose.scale.setScalar(1.38); // Beine bleiben im verkleinerten Kugelbild unterscheidbar.
          proxyPose.updateMatrix(); distant.mesh.setMatrixAt(i,proxyPose.matrix);
        });
        distant.mesh.instanceMatrix.needsUpdate=true;
      }
    },
    debug() {
      return actors.map(({kind,root:o})=>({id:o.name,kind,position:o.getWorldPosition(mutable).toArray(),yaw:o.rotation.y}));
    },
  };
}
