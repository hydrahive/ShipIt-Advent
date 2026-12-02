import { cabinTimber, cabinStone, cabinWool, cabinEndGrain } from './materials';
import * as T from 'three';
import { ball, box, Cutouts, cylinder, part, seed } from '../craft';
import { bevel, rings, timberUV } from './propsWood';
import { armchair, books, floorContact } from './propsFinish';
import { masonry } from './propsMasonry';
import { spruce } from '../spruce';

export const windowPose = { x: -.65, y: 1.32, z: -1.02, w: 1.06, h: .83 };
export const firePose = new T.Vector3(.83,.38,-.72);
export const treePose = new T.Vector3(-1.61,0,-.55);
const W=2.5, FRONT=2.75, BACK=windowPose.z, HEIGHT=2.43;

export function cabinRoom(root: T.Group) {
  const rng=seed(512), wood=new Cutouts(), stone=new Cutouts(), upholstery=new Cutouts(), decor=new Cutouts();
  const timber=()=>[0xc39c73,0xb48c68,0xb79070,0xd0a780][Math.floor(rng()*4)];
  const cutEnds=new Cutouts(), chink=new Cutouts(), marks=new Cutouts();
  const log=(length:number,r:number)=>timberUV(bevel(length,r*1.93,r*2.18,.026),'x',rng()*4);
  // Dark recessed end of the joint: seal real holes without placing a lit
  // clay surface at the depth of the rounded log faces.
  const seal = (x0:number,x1:number,y0:number,y1:number,z0:number,z1:number) =>
    chink.add(box(x1-x0,y1-y0,z1-z0),0x100c09,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
  const lo = -.08, hi = HEIGHT+.08, sealEdge = .10, thickness = .025;
  seal(-W-sealEdge,-W-sealEdge+thickness,lo,hi,BACK-sealEdge,FRONT+sealEdge);
  seal(W+sealEdge-thickness,W+sealEdge,lo,hi,BACK-sealEdge,FRONT+sealEdge);
  seal(-W-sealEdge,W+sealEdge,lo,hi,FRONT+sealEdge-thickness,FRONT+sealEdge);
  const left=windowPose.x-windowPose.w/2, right=windowPose.x+windowPose.w/2;
  const bottom=windowPose.y-windowPose.h/2, top=windowPose.y+windowPose.h/2;
  const back = (x0:number,x1:number,y0:number,y1:number) => seal(x0,x1,y0,y1,BACK-sealEdge,BACK-sealEdge+thickness);
  back(-W-sealEdge,left,lo,hi); back(right,W+sealEdge,lo,hi);
  back(left,right,lo,bottom); back(left,right,top,hi);
  seal(-W-sealEdge,W+sealEdge,lo,lo+thickness,BACK-sealEdge,FRONT+sealEdge);
  seal(-W-sealEdge,W+sealEdge,hi-thickness,hi,BACK-sealEdge,FRONT+sealEdge);
  for(let k=0;k<16;k++) {
    const y=.074+k*.153, tint=k%4?0x986c49:0x7d613d;
    for (const x of [-W-.086,W+.086]) cutEnds.add(rings(.069).rotateZ(Math.PI/2),tint,x,y,BACK);
    const x=-2.34+rng()*4.7;
    for(let i=0;i<2;i++) marks.add(box(.065+rng()*.16,.004,.002).rotateZ((rng()-.5)*.09),0x39271f,x+i*.122,y+.026,BACK+.09);
  }
  for(let i=0;i<16;i++) {
    const y=.074+i*.153, r=.076+rng()*.012;
    if (y>windowPose.y-windowPose.h/2-.05 && y<windowPose.y+windowPose.h/2+.05) {
      const l=windowPose.x-windowPose.w/2, h=windowPose.x+windowPose.w/2;
      wood.add(log(l+W,r),timber(),(l-W)/2,y,BACK);
      wood.add(log(W-h,r),timber(),(h+W)/2,y,BACK);
    } else wood.add(log(5.15,r),timber(),0,y,BACK);
    wood.add(log(5.15,r),timber(),0,y,FRONT);
    for (const x of [-W,W]) wood.add(log(FRONT-BACK+.22,r).rotateY(Math.PI/2),timber(),x,y,(FRONT+BACK)/2);
  }
  let edge=-W;
  while (edge<W-.04) {
    const width=Math.min(W-edge,.17+rng()*.16), x=edge+width*.5;
    const split=BACK+.76+rng()*2.2;
    for(const [a,b] of [[BACK,split],[split,FRONT]]) {
      const color=Math.abs(x-.30)<.52?[0xc3a17e,0xb99772][Math.floor(rng()*2)]:timber();
      wood.add(timberUV(bevel(width-.004,.045,b-a-.007,.006),'z',rng()*4),color,x,-.024,(a+b)*.5);
    }
    wood.add(timberUV(box(width-.004,.058,FRONT-BACK),'z',rng()*4),timber(),x,HEIGHT,(FRONT+BACK)*.5);
    edge+=width;
  }
  chink.finish(root,new T.MeshBasicMaterial({vertexColors:true, depthWrite:true, toneMapped:false, fog:false})).name='cabin-clay-chinking';
  marks.finish(root).name='cabin-timber-splits';
  const endGrain=cabinEndGrain(); cutEnds.finish(root,endGrain).name='cabin-beam-ends';
  for (const z of [-.80,-.12,.62,1.36,2.1,2.68]) wood.add(box(5,.16,.17),0xa67958,0,HEIGHT-.105,z);
  for (const x of [-1.23,-.08]) {
    wood.add(box(.092,.99,.14),0x926a48,x,windowPose.y,BACK+.076);
    for (const y of [.859,1.781]) wood.add(box(.65,.094,.17),0xa67851,x+(x<-.65?.29:-.29),y,BACK+.08);
  }
  wood.add(box(.047,.83,.078),0x916547,windowPose.x,windowPose.y,BACK+.11);
  wood.add(box(1.09,.049,.075),0x916547,windowPose.x,windowPose.y,BACK+.11);
  wood.add(box(1.31,.069,.29),0xb99163,windowPose.x,.86,BACK+.145);

  const fx=firePose.x, fz=-.76;
  masonry(stone,wood,fx,fz).finish(root,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.22})).name='cabin-mortar';
  for (let i=0;i<3;i++) {
    // Hang from the lip of the mantel, outside the silhouette of the firebox.
    const x=fx+[-.485,.458,.625][i], c=i===1?0x53704d:0x9a3540, y=.785+(i%2)*.009, z=fz+.403;
    upholstery.add(bevel(.106,.214,.046,.023).rotateZ(.071*(i-1)),c,x,y,z);
    upholstery.add(ball(1).scale(.074,.042,.030).rotateZ(-.14),c,x+.031,y-.112,z+.006);
    upholstery.add(bevel(.126,.047,.058,.013),0xd6c6af,x,y+.095,z+.002);
    for (let j=0;j<4;j++) upholstery.add(box(.086,.004,.004),j%2?0xb7a58d:0xd9c7aa,x,y+.075+j*.011,z+.032);
  }
  for(const x of [fx-.48,fx+.44]) {
    decor.add(cylinder(.028,.039,.030,10),0x89724d,x,.943,fz+.21);
    decor.add(ball(.029).scale(.81,1.19,.81),0xa74c38,x,.981,fz+.21);
    decor.add(cylinder(.008,.010,.030,6),0x6a4830,x,1.016,fz+.21);
  }

  const ax=1.76,az=.52;
  armchair(upholstery,wood,ax,az);
  floorContact(root,'cabin-floor-contact',[[ax,.006,az,.56,.52], ...([-1,1] as const).flatMap(s=>[-.30,.31].map(d=>[ax+s*.37,.007,az+d,.113,.113] as const)),[treePose.x,.006,treePose.z,.52,.49],[-1.88,.006,BACK+.21,.38,.29],[fx,.006,fz+.30,.71,.56],[-.7,.006,.325,.16,.15],[.7,.006,.325,.16,.15],[-.7,.006,-.325,.16,.15],[.7,.006,-.325,.16,.15]]);
  upholstery.add(ball(1).scale(.90,.023,.70),0x774038,.92,.014,.83);
  upholstery.add(ball(1).scale(.81,.021,.61),0x985e46,.92,.020,.83);
  books(decor,BACK);
  for(let i=0;i<4;i++) wood.add(box(.61,.043,.23),0xc0a183,-1.88,.51+i*.30,BACK+.20);
  for(const x of [-2.197,-1.56]) wood.add(box(.045,1.54,.25),0xab8667,x,.78,BACK+.20);

  const extraBoughs=new Cutouts();
  const tree=spruce(1.49,.47,true,false); tree.crown.position.copy(treePose); tree.trunk.position.copy(treePose);
  tree.crown.receiveShadow=true; root.add(tree.trunk);
  const source=tree.crown.geometry.clone();
  const vertexColors=source.attributes.color;
  extraBoughs.add(source,0x32533b,0,0,0);
  for(let i=0;i<11;i++)for(let j=0;j<5;j++) {
    const a=2.4*i+j*1.257, width=.33*(1-i/12), y=.29+i*.101;
    extraBoughs.add(ball(1).scale(width*.60,.034,width*.19).rotateY(-a),j%2?0x39563a:0x2a4632,
      Math.cos(a)*width*.59,y,Math.sin(a)*width*.59);
  }
  const foliageMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide});
  foliageMaterial.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 sprig;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsprig=position;');
    shader.fragmentShader='varying vec3 sprig;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      vec3 wav=vec3(sin(sprig.x*380.+sprig.y*240.),0.,sin(sprig.z*370.-sprig.y*290.));
      normal=normalize(normal+wav*.089);`);
  };
  const crown=extraBoughs.finish(root,foliageMaterial); crown.position.copy(treePose); crown.receiveShadow=true;
  const crownColors=crown.geometry.attributes.color;
  for(let i=0;i<vertexColors.count;i++) crownColors.setXYZ(i,vertexColors.getX(i),vertexColors.getY(i),vertexColors.getZ(i));
  wood.add(timberUV(bevel(.36,.09,.37),'x',.17),0xb18a61,treePose.x,.05,treePose.z);
  const bulbs=new Cutouts(), ornaments=new Cutouts(), gifts=new Cutouts();
  tree.ornaments.forEach(({x,y,z},i)=>{
    const px=treePose.x+x, pz=treePose.z+z, y0=treePose.y+y;
    ornaments.add(new T.SphereGeometry(.021+rng()*.012,14,9),[0xa62232,0xc68a42,0x366a61,0xbfb8a5][i%4],px,y0-.039,pz);
    ornaments.add(cylinder(.0045,.0045,.010,6),0xc79856,px,y0-.010,pz);
    bulbs.add(ball(.0055),i%4===0?0xffbe83:0xffe6a3,px*.999,y0+.007,pz);
  });
  for(let i=0;i<5;i++) {
    const x=treePose.x+(i%3-1)*.142, y=.051+i%3*.009, z=treePose.z+.17+Math.floor(i/3)*.153;
    const angle=(rng()-.5)*.8, w=.095+rng()*.05, h=y*2;
    const paper=new T.BoxGeometry(w,h,.10,5,4,5), pp=paper.attributes.position;
    for(let v=0;v<pp.count;v++) {
      const a=pp.getX(v),b=pp.getY(v),c=pp.getZ(v),d=.0016*Math.sin(a*82+b*148+c*173)*Math.cos(c*154-a*94);
      pp.setXYZ(v,a*(1+d*21),b*(1+d*23),c*(1+d*20));
    }
    paper.computeVertexNormals();
    gifts.add(paper.rotateY(angle),[0x984338,0xd3b88f,0x566952][i%3],x,y,z);
    gifts.add(box(w*1.014,h*.17,.104).rotateY(angle),0xe0b56d,x,y,z);
    gifts.add(box(.019,.003,.106).rotateY(angle),0xd6ac63,x,h+.003,z);
    gifts.add(new T.TorusGeometry(.016,.0034,6,12).scale(1.38,.69,1).rotateZ(.69).rotateY(angle),0xe3bc76,x-.011,h+.013,z);
    gifts.add(new T.TorusGeometry(.016,.0034,6,12).scale(1.38,.69,1).rotateZ(-.69).rotateY(angle),0xdbad67,x+.011,h+.013,z);
  }
  ornaments.finish(root,new T.MeshPhysicalMaterial({vertexColors:true,metalness:.61,roughness:.245,clearcoat:.65,clearcoatRoughness:.22})).name='cabin-tree-baubles';
  gifts.finish(root,new T.MeshStandardMaterial({vertexColors:true,roughness:.68})).name='cabin-tree-gifts';
  // Branchlets sweep in two directions over a curved cord; a second layer hangs over the lip.
  const needles=new Cutouts();
  for(let i=0;i<29;i++) {
    const u=i/28,x=fx-.52+u*1.04,y=.928-.065*Math.sin(u*Math.PI), z=fz+.32+.043*Math.sin(u*Math.PI);
    for (const side of [-1,1]) for(let j=0;j<4;j++) {
      const a=side*(.35+j*.21), span=.023+rng()*.033, v=y+.012+(rng()-.5)*.032;
      needles.add(cylinder(0,.0036,span*2,4).rotateZ(a+side*.77).rotateX(j*.43),[0x31543d,0x49634b,0x223f30,0x55715a][(i+j)%4],x+side*j*.008,v,z+side*.018+j*.008);
    }
    if(i%3===0) bulbs.add(ball(.006),i%2?0xffd69a:0xe6a66f,x+.01,y+.012,z+.034);
    if(i%5===0) decor.add(ball(.013),0x893b37,x,y+.008,z+.028);
  }
  needles.finish(root).name='cabin-mantel-fir';
  // Schwere Stoffbahnen neben der Scheibe; keine Interaktion und kein extra Draw.
  for(const side of [-1,1]) {
    const fall=new T.PlaneGeometry(.268,.984,23,19), a=fall.attributes.position, uv=fall.attributes.uv;
    for(let i=0;i<a.count;i++) {
      const u=uv.getX(i),v=uv.getY(i), wave=Math.sin(u*27+v*.45), taper=.76+.24*(1-v);
      a.setXYZ(i,windowPose.x+side*(.57+(u-.49)*.268*taper+.027*(1-v)),
        windowPose.y+(v-.47)*.984+.011*wave*(1-v),BACK+.117+.024*wave+.022*(1-v));
      uv.setXY(i,u*1.7,v*4.4);
    }
    fall.computeVertexNormals();upholstery.add(fall,0x795044,0,0,0);
  }
  const woodMesh=wood.finish(root,cabinTimber()); woodMesh.name='cabin-timber';
  // Simulate occlusion on the rounded shoulders at the actual log joints.
  // The recessed seal cannot suppress highlights on the foreground wood itself.
  const { position: beamP, normal: beamN, color: beamC } = woodMesh.geometry.attributes;
  for (let i=0;i<beamP.count;i++) {
    const x=beamP.getX(i), y=beamP.getY(i), z=beamP.getZ(i);
    if (y<.07 || y>2.36 || (Math.abs(Math.abs(x)-W)>.091 &&
      Math.min(Math.abs(z-BACK),Math.abs(z-FRONT))>.091)) continue;
    const course = (y-.074)/.153;
    const joint = Math.abs(course-Math.round(course));
    const shoulder = Math.abs(beamN.getY(i));
    const occlusion = 1 - .52*T.MathUtils.smoothstep(joint,.27,.46)*T.MathUtils.smoothstep(shoulder,.14,.67);
    beamC.setXYZ(i,beamC.getX(i)*occlusion,beamC.getY(i)*occlusion,beamC.getZ(i)*occlusion);
  }
  const stoneMesh=stone.finish(root,cabinStone()); stoneMesh.name='cabin-masonry';
  const clothMesh=upholstery.finish(root,cabinWool()); clothMesh.name='cabin-textiles'; clothMesh.castShadow=true; clothMesh.layers.enable(1);
  const trim=decor.finish(root); trim.name='cabin-books-and-garland';
  bulbs.finish(root,new T.MeshBasicMaterial({vertexColors:true})).name='cabin-string-lights';
  const ember=new Cutouts();
  for(let i=0;i<8;i++) ember.add(cylinder(.046,.060,.30,9).rotateZ(Math.PI/2).rotateY(rng()*Math.PI),i%3===0?0x4f2c20:0x291e1a,fx+(rng()-.5)*.32,.15+i%3*.034,fz+.19+(rng()-.5)*.18);
  ember.finish(root).name='cabin-firewood';
  for(const mesh of [woodMesh,stoneMesh,clothMesh]) mesh.receiveShadow=true;
  const hearth=part(root,new T.PlaneGeometry(.69,.61),new T.MeshBasicMaterial({color:0x221817}),fx,.425,fz-.047);
  hearth.name='cabin-fire-back';
}
