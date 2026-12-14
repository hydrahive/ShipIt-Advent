import * as T from 'three';
import { ball, box, Cutouts, cylinder, part, seed } from './craft';
import { bevel } from './holz';
import type { Stoff } from './raum';
import { partikel } from './kamin';

export function ofen(root:T.Group,m:Stoff) {
  const eisen=new Cutouts(),ziegel=new Cutouts(),glut=new Cutouts(),rnd=seed(38);
  ziegel.add(bevel(1.09,1.35,.8,.08),0xd2a886,0,.68,-.46);
  ziegel.add(new T.SphereGeometry(.54,24,12,0,Math.PI*2,0,Math.PI/2).scale(1,.74,.72),0xefc392,0,1.31,-.46);
  ziegel.add(bevel(1.22,.095,1),0xffcf9a,0,.689,-.39);
  for(let i=0;i<13;i++) {
    const a=i/12*Math.PI;
    ziegel.add(bevel(.16,.095,.245).rotateZ(a),i%2?0xb7633e:0xd68157,.41*Math.cos(a),.97+.39*Math.sin(a),.019);
  }
  ziegel.finish(root,m.stein).receiveShadow=true;
  eisen.add(cylinder(.108,.13,1.41,36),0x312c29,0,2.18,-.46);
  for(const y of [1.71,2.23,2.78]) eisen.add(cylinder(.14,.14,.035,36),0x594a40,0,y,-.46);
  // Zwei konzentrische Bögen: tiefe Laibung und vorstehender Gussfalz.
  for(const [r,stark,tiefe,farbe] of [[.348,.033,.074,0x211c18],[.314,.014,.098,0x7d5836]]) {
    eisen.add(new T.TorusGeometry(r,stark,10,42,Math.PI),farbe,0,.97,tiefe);
    for(const seite of [-1,1]) eisen.add(bevel(2*stark,.225,2*stark),farbe,seite*r,.86,tiefe);
  }
  // Massives Türblatt mit offenem Luftschlitz; dahinter liegen glühende Kohlen.
  const form=new T.Shape();
  form.moveTo(-.315,-.195); form.lineTo(.315,-.195); form.lineTo(.315,0);
  form.absarc(0,0,.315,0,Math.PI,false); form.closePath();
  const spalt=new T.Path(); spalt.moveTo(-.257,-.13);spalt.lineTo(-.257,.003);
  spalt.lineTo(.257,.003);spalt.lineTo(.257,-.13);spalt.closePath();form.holes.push(spalt);
  eisen.add(new T.ExtrudeGeometry(form,{depth:.052,bevelSize:.008,bevelThickness:.006,bevelSegments:3}),0x252326,0,.97,.047);
  for(let i=-3;i<=3;i++) eisen.add(bevel(.013,.146,.027,.005),0x43332a,i*.066,.91,.079);
  for(const y of [.83,.99]) eisen.add(bevel(.558,.022,.038),0x765741,0,y,.113);
  for(const y of [.822,1.091]) {
    eisen.add(cylinder(.028,.028,.095,18),0x4c3a2a,-.319,y,.127);
    eisen.add(bevel(.157,.037,.023),0x453526,-.252,y,.118);
    eisen.add(ball(.014),0xbc9161,-.198,y,.135);
  }
  eisen.add(cylinder(.019,.019,.24,16).rotateZ(Math.PI/2),0x9b7856,.043,1.112,.177);
  for(const x of [-.055,.141]) eisen.add(box(.032,.036,.08),0x5c4331,x,1.112,.138);
  eisen.add(new T.TorusGeometry(.049,.009,8,24),0xaa7c41,0,1.218,.111);
  eisen.add(box(.58,.28,.05),0x181416,0,.33,-.036);
  for(let i=0;i<8;i++) eisen.add(cylinder(.042,.05,.22).rotateX(1.57),0xac7245,(i%4-1.5)*.117,.263+Math.floor(i/4)*.10,.004);
  eisen.finish(root,new T.MeshStandardMaterial({vertexColors:true,metalness:.24,roughness:.89}));
  part(root,box(.57,.16,.018),new T.MeshBasicMaterial({color:0x9e2408}),0,.91,-.037);
  for(let i=0;i<72;i++) glut.add(ball(.014+rnd()*.021),i%3?0xff610c:0xffba39,(rnd()-.5)*.54,.844+rnd()*.089,.002);
  const asche=glut.finish(root,new T.MeshBasicMaterial({vertexColors:true}));
  const dampf=partikel(root,14,0x443329,.17);
  return (t:number,f:number,klein:boolean)=>{
    asche.material.color.setScalar(f);
    dampf(t,klein,(i,zeit)=>[.06*Math.sin(i+zeit),1.35+(i*.61+zeit*.27)%1,-.24]);
  };
}
