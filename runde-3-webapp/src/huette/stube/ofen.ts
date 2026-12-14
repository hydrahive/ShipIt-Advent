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
    ziegel.add(bevel(.16,.095,.15).rotateZ(a),i%2?0xb7633e:0xd68157,.41*Math.cos(a),.97+.39*Math.sin(a),-.013);
  }
  ziegel.finish(root,m.stein).receiveShadow=true;
  eisen.add(cylinder(.108,.13,1.41,18),0x43332a,0,2.18,-.46);
  for(const y of [1.71,2.23,2.78]) eisen.add(cylinder(.14,.14,.045,20),0x867162,0,y,-.46);
  const form=new T.Shape(); form.moveTo(-.355,-.22);form.lineTo(.355,-.22);form.lineTo(.355,0);form.absarc(0,0,.355,0,Math.PI,false);
  eisen.add(new T.ExtrudeGeometry(form,{depth:.025,bevelSize:.009,bevelThickness:.008,bevelSegments:2}),0x252326,0,.97,-.04);
  for(let i=0;i<9;i++) eisen.add(box(.019,.22,.038),0x33211a,(i-4)*.068,.94,.055);
  for(const y of [.82,1.06]) eisen.add(bevel(.66,.035,.057),0x614d39,0,y,.057);
  eisen.add(new T.TorusGeometry(.064,.012,6,18),0xb98d4f,0,1.19,.052);
  eisen.add(box(.58,.28,.05),0x181416,0,.33,-.036);
  for(let i=0;i<8;i++) eisen.add(cylinder(.042,.05,.22).rotateX(1.57),0xac7245,(i%4-1.5)*.117,.263+Math.floor(i/4)*.10,.004);
  eisen.finish(root,new T.MeshStandardMaterial({vertexColors:true,metalness:.48,roughness:.48}));
  part(root,box(.58,.2,.018),new T.MeshBasicMaterial({color:0x9e2408}),0,.94,.007);
  for(let i=0;i<72;i++) glut.add(ball(.014+rnd()*.021),i%3?0xff610c:0xffba39,(rnd()-.5)*.54,.856+rnd()*.105,.022);
  const asche=glut.finish(root,new T.MeshBasicMaterial({vertexColors:true}));
  const dampf=partikel(root,14,0x443329,.17);
  return (t:number,f:number,klein:boolean)=>{
    asche.material.color.setScalar(f);
    dampf(t,klein,(i,zeit)=>[.06*Math.sin(i+zeit),1.35+(i*.61+zeit*.27)%1,-.24]);
  };
}
