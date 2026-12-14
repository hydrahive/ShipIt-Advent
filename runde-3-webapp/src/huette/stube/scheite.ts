import * as T from 'three';
import { Cutouts, ball, seed } from './craft';

// Zwei UV-Räume im selben Material: Mantel [0,1], Stirnholz [2,3].
export function brennholz(root:T.Group) {
  const rnd=seed(4672), stamm=new Cutouts(), asche=new Cutouts();
  for(const [x,y,z,laenge,r,winkel,neigung] of [
    [-.01,.188,.095,.47,.049,-.34,.02], [.03,.187,.295,.5,.043,.36,-.03],
    [-.11,.242,.235,.355,.043,1.08,-.14], [.108,.235,.19,.412,.048,-1.13,.1],
    [.006,.306,.237,.45,.039,.28,.14]
  ]) {
    const g=new T.CylinderGeometry(r*.87,r,laenge,42,12);
    const {position:p,normal,uv}=g.attributes;
    for(let i=0;i<p.count;i++) {
      const a=Math.atan2(p.getZ(i),p.getX(i)), h=p.getY(i);
      const f=1+.046*Math.cos(5*a+h*11)+.039*Math.sin(13*a+h*7)+.032*Math.sin(19*a-h*5);
      p.setXYZ(i,p.getX(i)*f,h+.004*Math.sin(8*a),p.getZ(i)*f);
      if(Math.abs(normal.getY(i))>.95) uv.setX(i,uv.getX(i)+2);
    }
    g.computeVertexNormals();
    stamm.add(g.rotateZ(Math.PI/2+neigung).rotateY(winkel),0xffffff,x,y,z);
  }
  const rinde=new T.MeshStandardMaterial({roughness:.99});
  rinde.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 holzUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nholzUV=uv;');
    s.fragmentShader=`varying vec2 holzUV;
      float korn(vec2 v){return fract(sin(dot(v,vec2(29.3,17.1)))*18946.3);}
      `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=holzUV;
      float n=korn(floor(p*vec2(140.,260.)));
      if(p.x>1.5){
        vec2 d=p-vec2(2.46,.52);
        float radius=length(d)*2.+.03*sin(d.x*23.)+.015*n;
        float ring=smoothstep(.03,.34,abs(sin(radius*36.)));
        diffuseColor.rgb=mix(vec3(.066,.025,.009),vec3(.34,.17,.061),ring)*(.55+.45*n)*(1.-.84*smoothstep(.76,.97,radius));
      }else{
        float u=p.x*54.+.32*sin(p.y*18.+p.x*16.)+.2*n;
        float falte=korn(vec2(floor(u),floor(p.y*6.+sin(u*.22))));
        float spalt=1.-smoothstep(.0,.11,fract(u));
        diffuseColor.rgb=vec3(.105,.046,.017)*(.15+falte)*(.44+.56*n)*(1.-.8*spalt);
        diffuseColor.rgb+=vec3(.29,.012,.001)*spalt*smoothstep(.72,.93,falte);
      }`);
  };
  const mesh=stamm.finish(root,rinde);
  mesh.castShadow=mesh.receiveShadow=true;
  for(let i=0;i<320;i++) {
    const r=.004+rnd()**2*.022;
    asche.add(ball(r).scale(1,.38,.84),[0x372d29,0x806a56,0xa48e75,0x191515][i%4],(rnd()-.5)*.64,.144+r*.19,.28+rnd()*.205);
  }
  asche.finish(root).receiveShadow=true;
}
