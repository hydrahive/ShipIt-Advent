import { cabinTimber, cabinStone, cabinWool } from './materials';
import * as T from 'three';
import { ball, box, Cutouts, cylinder, part, seed } from '../craft';
import { spruce } from '../spruce';

export const windowPose = { x: -.65, y: 1.32, z: -1.02, w: 1.06, h: .83 };
export const firePose = new T.Vector3(.83,.38,-.72);
export const treePose = new T.Vector3(-1.61,0,-.55);
const W=2.5, FRONT=2.75, BACK=windowPose.z, HEIGHT=2.43;

export function cabinRoom(root: T.Group) {
  const rng=seed(512), wood=new Cutouts(), stone=new Cutouts(), upholstery=new Cutouts(), decor=new Cutouts();
  const timber=()=>[0xc39c73,0xb48c68,0xb79070,0xd0a780][Math.floor(rng()*4)];
  const log=(length:number,r:number)=>cylinder(r*.99,r,length,9).rotateZ(Math.PI/2);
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
  for(let j=0;j<21;j++) {
    const x=(j-10)*.24;
    wood.add(box(.238,.045,FRONT-BACK),timber(),x,-.024,(FRONT+BACK)/2);
    wood.add(box(.238,.058,FRONT-BACK),timber(),x,HEIGHT,(FRONT+BACK)/2);
  }
  for (const z of [-.80,-.12,.62,1.36,2.1,2.68]) wood.add(box(5,.16,.17),0xa67958,0,HEIGHT-.105,z);
  for (const x of [-1.23,-.08]) {
    wood.add(box(.092,.99,.14),0x926a48,x,windowPose.y,BACK+.076);
    for (const y of [.859,1.781]) wood.add(box(.65,.094,.17),0xa67851,x+(x<-.65?.29:-.29),y,BACK+.08);
  }
  wood.add(box(.047,.83,.078),0x916547,windowPose.x,windowPose.y,BACK+.11);
  wood.add(box(1.09,.049,.075),0x916547,windowPose.x,windowPose.y,BACK+.11);
  wood.add(box(1.31,.069,.29),0xb99163,windowPose.x,.86,BACK+.145);

  const fx=firePose.x, fz=-.76;
  stone.add(box(1.16,.11,.73),0x716966,fx,.057,fz+.19);
  stone.add(box(.80,.64,.14),0x2d2726,fx,.38,fz-.13);
  for(let row=0;row<14;row++) {
    const y=.18+row*.151;
    for(let i=0;i<5;i++) {
      if(row<4 && i>0 && i<4) continue;
      const x=fx+(i-2)*(.19-row*.004)+(row%2-.5)*.045;
      stone.add(ball(1).scale(.126-row*.002,.092,.13).rotateY(rng()*2),[0x989087,0x7d7772,0xa69a8b,0x6a6865][(row+i)%4],x,y,fz+(row<4?.17:.018));
    }
  }
  for (const side of [-1,1]) for(let row=0;row<4;row++) stone.add(ball(1).scale(.12,.096,.258),0x77706a,fx+side*.366,.20+row*.149,fz+.025);
  wood.add(box(1.15,.095,.34),0xa16f47,fx,.85,fz+.13);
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

  const tree=spruce(1.39,.44,false,false); tree.crown.position.copy(treePose); tree.trunk.position.copy(treePose); root.add(tree.crown,tree.trunk);
  const bulbs=new Cutouts();
  for(let i=0;i<36;i++) {
    const a=i*2.39,y=.30+i*.025,r=.41*(1-y/1.53);
    decor.add(ball(.027),[0xab2b37,0xc99447,0x62917f][i%3],treePose.x+Math.cos(a)*r,y,treePose.z+Math.sin(a)*r);
    bulbs.add(ball(.011),i%3===0?0xffbc83:0xffe6a3,treePose.x+Math.cos(a+.46)*r,y+.02,treePose.z+Math.sin(a+.46)*r);
  }
  for(let i=0;i<30;i++) {
    const x=fx-.50+i/29;
    decor.add(ball(1).scale(.079,.028,.034).rotateZ((rng()-.5)*2),i%2?0x385944:0x284d3b,x,.905-.04*Math.sin(i/29*Math.PI),fz+.25);
    if(i%3===0) bulbs.add(ball(.012),0xffcf84,x,.896,fz+.29);
  }
  const woodMesh=wood.finish(root,cabinTimber()); woodMesh.name='cabin-timber';
  const { position, uv } = woodMesh.geometry.attributes;
  for (let i=0;i<uv.count;i++) uv.setXY(i, uv.getX(i) + Math.floor(position.getY(i)*6.54)*.391,
    uv.getY(i) + Math.floor(position.getX(i)*4.17)*.283);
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
