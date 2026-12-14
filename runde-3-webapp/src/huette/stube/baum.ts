import * as THREE from 'three';
import { addFir,treeRandom } from './tanne';
import { Cutouts,cylinder,ball } from './craft';
function starGeometry() {
  const xyz: number[] = [];
  const outer = .129;
  for (const sign of [1, -1]) {
    const edge = (i: number) => {
      const a = i * Math.PI / 5, r = outer * (i % 2 ? .46 : 1);
      return [-Math.sin(a) * r, Math.cos(a) * r, sign * .009];
    };
    for (let i = 0; i < 10; i++) {
      const a = edge(i), b = edge(i + 1);
      xyz.push(0, 0, sign * .037, ...(sign > 0 ? [...a, ...b] : [...b, ...a]));
      if (sign > 0) {
        const c = edge(i).slice(0, 2).concat(-.009), d = edge(i + 1).slice(0, 2).concat(-.009);
        xyz.push(...a, ...c, ...d, ...a, ...d, ...b);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  g.computeVertexNormals();
  return g;
}

export function baum(root:THREE.Group) {
  const aeste=addFir(root,2.2), rnd=treeRandom(329);
  const deko=new Cutouts(),wachs=new Cutouts(),glanz=new Cutouts(),punkte:THREE.Vector3[]=[];
  deko.add(starGeometry(),0xffd055,-.025,2.21,.025);
  for(const [i,ast] of aeste.flat().entries()) {
    const p=ast.at(.96);
    if(p.z<-.1) continue;
    const {x,y,z}=p;
    if(i%3!==1) {
      const kerze=ast.at(.77);
      wachs.add(cylinder(.012,.014,.1),0xffe6a1,kerze.x,kerze.y+.07,kerze.z);
      punkte.push(kerze.add(new THREE.Vector3(0,.14,0)));
    }
    deko.add(cylinder(.002,.002,.087),0xf5c775,x,y-.044,z);
    if (i%4===0) {
      // Rot-weiße Zuckerstangen aus durchgehenden, abwechselnden Ringsegmenten.
      const weg=new THREE.CatmullRomCurve3([[0,-.18],[0,-.08],[0,-.03],[.025,0],[.052,-.007],[.062,-.035]].map(([u,v])=>new THREE.Vector3(u,v,0)));
      for(let j=0;j<16;j++) {
        const start=weg.getPointAt(j/16),ende=weg.getPointAt((j+1)/16);
        deko.add(new THREE.TubeGeometry(new THREE.LineCurve3(start,ende),1,.012,8).rotateZ(.27),j%2?0xf42121:0xfffce9,x,y,z+.03);
      }
    } else if (i%4===1) {
      deko.add(starGeometry().scale(.54,.54,.54).rotateZ(rnd()),0xffd452,x,y-.09,z);
    } else {
      deko.add(new THREE.SphereGeometry(.049,14,9).scale(1,.93,1),i%4===2?0xde1422:0xb41610,x,y-.087,z);
    }
    for(let j=0;j<5;j++) {
      const q=ast.at(.53+.45*rnd());
      glanz.add(new THREE.BoxGeometry(.005,.08+.08*rnd(),.002).rotateZ(rnd()*.23),0xffdb94,q.x,q.y-.06,q.z);
    }
  }
  const schmuck=deko.finish(root,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.27,metalness:.1}));
  const lametta=glanz.finish(root,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.46,emissive:0xffbf55}));
  wachs.finish(root);
  const flammen=new THREE.InstancedMesh(ball(.013),new THREE.MeshBasicMaterial({color:0xffda73,toneMapped:false}),punkte.length);
  root.add(flammen);
  const halo=new THREE.BufferGeometry().setFromPoints(punkte);
  const licht=new THREE.PointsMaterial({color:0xff9827,size:.22,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
  licht.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    diffuseColor.a*=exp(-9.*length(gl_PointCoord-.5));
    #include <opaque_fragment>`);};
  root.add(new THREE.Points(halo,licht));
  const temp=new THREE.Object3D();
  return {punkte, update(t:number) {
    punkte.forEach((p,i)=>{
      temp.position.copy(p); temp.rotation.z=.14*Math.sin(t*7+i);
      temp.scale.set(1,1.67+.47*Math.sin(i+t*(6+i%4)),1); temp.updateMatrix();
      flammen.setMatrixAt(i,temp.matrix);
    });
    flammen.instanceMatrix.needsUpdate=true;
    licht.opacity=.88+.11*Math.sin(t*5);
    schmuck.rotation.y=.013*Math.sin(t*1.6);
    lametta.material.emissiveIntensity=.33+.24*Math.cos(t*2.7);
    lametta.rotation.y=.016*Math.cos(t*2.1);
  }};
}
