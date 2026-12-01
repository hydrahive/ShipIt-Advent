import { cabinTimber, cabinStone, cabinWool, cabinEndGrain } from './materials';
import * as T from 'three';
import { ball, box, Cutouts, cylinder, part, seed } from '../craft';
import { bevel, rings, timberUV } from './propsWood';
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
  for (const x of [-W,W]) chink.add(box(.14,HEIGHT,FRONT-BACK),0x554435,x,HEIGHT*.5,(FRONT+BACK)*.5);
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
  chink.finish(root).name='cabin-clay-chinking';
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
  masonry(stone,wood,fx,fz).finish(root).name='cabin-mortar';
  for (let i=0;i<3;i++) {
    const x=fx-.32+i*.29, c=i===1?0x5c6649:0x9a3540;
    upholstery.add(ball(1).scale(.064,.151,.031),c,x,.669,fz+.31);
    upholstery.add(ball(1).scale(.105,.046,.039).rotateZ(.23),c,x+.031,.556,fz+.32);
    upholstery.add(ball(1).scale(.071,.030,.037),0xe2d6c6,x,.789,fz+.31);
  }

  const ax=1.48,az=.20;
  upholstery.add(ball(1).scale(.48,.16,.45),0x6e3e39,ax,.44,az);
  upholstery.add(ball(1).scale(.45,.59,.19).rotateX(-.12),0x743f37,ax,.82,az-.33);
  for (const x of [ax-.44,ax+.44]) {
    upholstery.add(ball(1).scale(.12,.18,.46),0x764944,x,.62,az);
    for(const z of [az-.28,az+.29]) wood.add(cylinder(.036,.024,.33,9),0x824e35,x,.16,z);
  }
  const cloth=new T.PlaneGeometry(.53,.87,22,32), p=cloth.attributes.position;
  for(let i=0;i<p.count;i++) {
    const u=p.getX(i),v=(p.getY(i)+.435)/.87;
    p.setXYZ(i,ax-.15+u,.47+.51*Math.max(0,1-v*1.52)+.022*Math.sin(u*48+v*5),az-.41+v*.78);
  }
  cloth.computeVertexNormals(); upholstery.add(cloth,0xcca178,0,0,0);
  upholstery.add(ball(1).scale(.90,.023,.70),0x774038,.92,.014,.83);
  upholstery.add(ball(1).scale(.81,.021,.61),0x985e46,.92,.020,.83);
  for(let i=0;i<21;i++) {
    const x=-2.08+(i%7)*.069,y=.63+Math.floor(i/7)*.30,z=BACK+.20;
    decor.add(box(.050,.15+rng()*.067,.14).rotateZ((rng()-.5)*.17),[0x733c35,0x41625a,0x665342,0x846b51][i%4],x,y,z);
  }
  for(let i=0;i<4;i++) wood.add(box(.61,.043,.23),0x8e694e,-1.88,.51+i*.30,BACK+.20);
  for(const x of [-2.197,-1.56]) wood.add(box(.045,1.54,.25),0x906749,x,.78,BACK+.20);

  const tree=spruce(1.49,.47,true,false); tree.crown.position.copy(treePose); tree.trunk.position.copy(treePose);
  tree.crown.receiveShadow=true; root.add(tree.crown,tree.trunk);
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
    gifts.add(bevel(w,h,.10,.003).rotateY(angle),[0x984338,0xd3b88f,0x566952][i%3],x,y,z);
    gifts.add(box(w*1.014,h*.13,.103).rotateY(angle),0xe0b56d,x,y,z);
    gifts.add(box(.019,.003,.106).rotateY(angle),0xd6ac63,x,h+.003,z);
    gifts.add(new T.TorusGeometry(.016,.003,5,9).rotateZ(.69).rotateY(angle),0xe3bc76,x-.011,h+.013,z);
    gifts.add(new T.TorusGeometry(.016,.003,5,9).rotateZ(-.69).rotateY(angle),0xdbad67,x+.011,h+.013,z);
  }
  ornaments.finish(root,new T.MeshPhysicalMaterial({vertexColors:true,metalness:.61,roughness:.245,clearcoat:.65,clearcoatRoughness:.22})).name='cabin-tree-baubles';
  gifts.finish(root,new T.MeshStandardMaterial({vertexColors:true,roughness:.68})).name='cabin-tree-gifts';
  for(let i=0;i<30;i++) {
    const x=fx-.50+i/29;
    decor.add(ball(1).scale(.079,.028,.034).rotateZ((rng()-.5)*2),i%2?0x385944:0x284d3b,x,.905-.04*Math.sin(i/29*Math.PI),fz+.25);
    if(i%3===0) bulbs.add(ball(.012),0xffcf84,x,.896,fz+.29);
  }
  const woodMesh=wood.finish(root,cabinTimber()); woodMesh.name='cabin-timber';
  const stoneMesh=stone.finish(root,cabinStone()); stoneMesh.name='cabin-masonry';
  const clothMesh=upholstery.finish(root,cabinWool()); clothMesh.name='cabin-textiles';
  const trim=decor.finish(root); trim.name='cabin-books-and-garland';
  bulbs.finish(root,new T.MeshBasicMaterial({vertexColors:true})).name='cabin-string-lights';
  const ember=new Cutouts();
  for(let i=0;i<8;i++) ember.add(cylinder(.046,.060,.30,9).rotateZ(Math.PI/2).rotateY(rng()*Math.PI),0x503026,fx+(rng()-.5)*.32,.15+i%3*.034,fz+.19+(rng()-.5)*.18);
  ember.finish(root).name='cabin-firewood';
  for(const mesh of [woodMesh,stoneMesh,clothMesh]) mesh.receiveShadow=true;
  const hearth=part(root,new T.PlaneGeometry(.69,.61),new T.MeshBasicMaterial({color:0x221817}),fx,.425,fz-.047);
  hearth.name='cabin-fire-back';
}
