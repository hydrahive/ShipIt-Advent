import { opaqueCabinDepth } from './shadowDepth';
import * as T from 'three';
import { DESK_SCALE } from '../../config/layout';
import { pose, seed, stamp } from '../craft';
import { spruce } from '../spruce';
import { windowPose } from './room';

function frost() {
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const c=canvas.getContext('2d')!,rng=seed(704);
  function branch(x:number,y:number,a:number,length:number,depth:number) {
    const u=x+Math.cos(a)*length,v=y+Math.sin(a)*length;
    c.lineWidth=.47+.31*depth;c.strokeStyle=`rgba(213,235,255,${.24+.09*depth})`;
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
    if(depth>0) for(const side of [-1,1]) for(const f of [.33,.68]) branch(x+(u-x)*f,y+(v-y)*f,a+side*.92,length*.46,depth-1);
  }
  for(let i=0;i<29;i++) {
    const edge=i%4,d=rng()*7,b=rng()*256;
    const [x,y,a]=[[b,d,Math.PI/2],[256-d,b,Math.PI],[b,256-d,-Math.PI/2],[d,b,0]][edge];
    branch(x,y,a+(rng()-.5)*.8,4+rng()*13,2);
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  return map;
}

export function cabinWindow(root:T.Group) {
  const outside=new T.Group();outside.name='cabin-window-outside';root.add(outside);
  const slope=new T.PlaneGeometry(54,34,72,48).rotateX(-Math.PI/2), p=slope.attributes.position;
  const ground=(x:number,z:number)=>.57+.22*Math.sin(x*.72)+.19*Math.sin(z*.7+x*.41)+.066*(-z-3);
  for(let i=0;i<p.count;i++) {
    const x=p.getX(i)-.6,z=p.getZ(i)-18.1;p.setXYZ(i,x,ground(x,z),z);
  }
  slope.computeVertexNormals();
  const snow=new T.Mesh(slope,new T.MeshStandardMaterial({color:0xa7c3e3,roughness:.80}));outside.add(snow);
  snow.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 slopeP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n slopeP=position;');
    shader.fragmentShader=`varying vec3 slopeP;
      float snowHash(vec2 p){return fract(sin(dot(p,vec2(71.37,177.31)))*43758.5453);}
      float snowNoise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(snowHash(i),snowHash(i+vec2(1.,0.)),f.x),mix(snowHash(i+vec2(0.,1.)),snowHash(i+1.),f.x),f.y);}
    `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float track=1.-smoothstep(.12,.49,abs(slopeP.x-1.6*sin(slopeP.z*.35)));
      vec2 drift=mat2(.8,.6,-.6,.8)*slopeP.xz;
      float grain=snowNoise(drift*71.)-.5;
      float fine=1.-smoothstep(.025,.12,length(fwidth(slopeP.xz)));
      diffuseColor.rgb *= .93+.12*sin(slopeP.x*2.+slopeP.z)+.21*grain*fine-.25*track;
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.27,.44,.67),.39*smoothstep(3.,24.,-slopeP.z));`);
  };
  const trees=spruce(2.6,.65,false,true,true), rng=seed(419);
  const forest=Array.from({length:28},(_,i)=>{
    const x=(rng()-.5)*13-1.1,z=-3.6-Math.floor(i/7)*3.35-rng()*3;
    return pose(x,ground(x,z),z,rng()*Math.PI*2,.52+rng()*.52);
  });
  const crown=stamp(trees.crown.geometry,trees.crown.material,forest);
  crown.castShadow=true; crown.receiveShadow=true; crown.layers.enable(1);
  opaqueCabinDepth(crown);
  snow.receiveShadow=true;
  outside.add(crown,stamp(trees.trunk.geometry,trees.trunk.material,forest));
  const sky=new T.Mesh(new T.SphereGeometry(30,40,20),new T.ShaderMaterial({
    side:T.BackSide,
    vertexShader:'varying vec3 skyRay;void main(){skyRay=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 skyRay;void main(){
      vec3 ray=normalize(skyRay);
      vec3 sky=mix(vec3(.007,.017,.041),vec3(.004,.010,.025),smoothstep(-.05,.60,ray.y));
      float d=length(ray-normalize(vec3(-.16,.19,-1.)));
      sky+=vec3(.65,.78,1.)*(.89*(1.-smoothstep(.019,.023,d))+.024*exp(-d*65.));
      gl_FragColor=vec4(sky,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));sky.position.set(windowPose.x,windowPose.y,windowPose.z);outside.add(sky);
  const geo=new T.BufferGeometry(), xyz=new Float32Array(105*3);
  geo.setAttribute('position',new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage));
  const flakes=new T.Points(geo,new T.PointsMaterial({color:0xd9edff,size:.010*DESK_SCALE,transparent:true,opacity:.55,depthWrite:false}));
  flakes.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
      diffuseColor.a *= 1.-smoothstep(.15,.50,length(gl_PointCoord-.5));`);
  };
  flakes.frustumCulled=false;outside.add(flakes);
  const seeds=Array.from({length:105},()=>[rng(),rng(),rng()]);
  const glass=new T.Mesh(new T.PlaneGeometry(windowPose.w,windowPose.h),new T.MeshBasicMaterial({map:frost(),transparent:true,depthWrite:false,opacity:.68}));
  const reflection = new T.Mesh(new T.PlaneGeometry(windowPose.w-.015,windowPose.h-.015),
    new T.MeshPhysicalMaterial({color:0x9ab5cc,metalness:.78,roughness:.19,transparent:true,opacity:.12,depthWrite:false}));
  reflection.position.set(windowPose.x,windowPose.y,windowPose.z+.077);
  reflection.name='cabin-window-reflection';root.add(reflection);
  glass.position.set(windowPose.x,windowPose.y,windowPose.z+.079);glass.name='cabin-window-frost';root.add(glass);
  return (t:number)=>{
    for(let i=0;i<seeds.length;i++) {
      const [x,y,z]=seeds[i];xyz[i*3]=(x-.53)*5.7+.12*Math.sin(t*.66+i);
      xyz[i*3+1]=.56+4.8*((1+y-((.07+.06*z)*t)%1)%1);xyz[i*3+2]=-1.40-z*11;
    }
    geo.attributes.position.needsUpdate=true;
  };
}
