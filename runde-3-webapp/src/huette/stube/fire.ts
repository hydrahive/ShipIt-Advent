import * as T from 'three';
import { ball, Cutouts, part, seed } from './craft';
const firePose = new T.Vector3();

export function fireVisual(root:T.Group) {
  const intensity={value:1}, clock={value:0};
  const fire=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    blending:T.NormalBlending,uniforms:{intensity,clock},
    vertexShader:`varying vec2 fireUV;
      void main(){fireUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 fireUV; uniform float intensity,clock;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
      // p.y=0 is the ember bed. Every tongue has its own moving tip and taper.
      float tongue(vec2 p,float base,float width,float height,float phase) {
        height *= .91 + .09*sin(clock*7.4+phase) + .065*sin(clock*13.8+phase*2.7);
        float rise=clamp(p.y/height,0.,1.);
        float bend=rise*(.058*sin(rise*5.7-clock*4.6+phase)+.042*sin(phase));
        float flicker=noise(vec2(rise*7.4+phase,clock*5.4));
        float span=width*(.12+.88*pow(1.-rise,.82))*(.84+.24*flicker);
        float crosswise=abs(p.x-base-bend)/max(span,.002);
        return (1.-smoothstep(.60,1.08,crosswise))*(1.-smoothstep(.87,1.,rise));
      }
      void main(){vec2 p=vec2(fireUV.x-.5,fireUV.y);
        p.x+=.105*(noise(p*vec2(6.,10.)-vec2(0.,clock*4.))-.5)*(.35+p.y);
        p.y+=.10*(noise(p*vec2(13.,6.)-vec2(0.,clock*6.))-.5);
        float a=tongue(p,-.257,.137,.66,1.3);
        float b=tongue(p,-.070,.148,.95,3.8);
        float c=tongue(p,.152,.145,.79,5.1);
        float d=tongue(p,.302,.093,.51,7.3);
        float shape=max(max(a,b),max(c,d));
        float envelope=smoothstep(.018,.09,p.y);
        float heat=shape*(1.-smoothstep(.18,.89,p.y));
        float striation=noise(vec2(p.x*24.+p.y*5.,p.y*13.-clock*7.5));
        heat*=.86+.14*striation;
        vec3 col=mix(vec3(.48,.016,.002),vec3(2.4,.48,.026),smoothstep(.025,.56,shape));
        col=mix(col,vec3(3.2,1.62,.49),smoothstep(.44,.94,heat));
        gl_FragColor=vec4(col,shape*envelope*intensity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const flames=new T.Group();flames.name='cabin-flame';flames.position.set(firePose.x,.183,firePose.z+.271);root.add(flames);
  const card=new T.PlaneGeometry(.57,.48).translate(0,.24,0);
  part(flames,card,fire).renderOrder=1;
  // Zweite, seitlich gedrehte Flammenreihe zwischen den hinteren Holzscheiten.
  const hinten=part(flames,card,fire,.015,-.015,-.13);
  hinten.rotation.y=-.48; hinten.scale.set(-.84,.77,1);
  const glowMat=new T.MeshBasicMaterial({color:new T.Color().setRGB(.83,.095,.013),transparent:true,opacity:.18,depthWrite:false});
  const glow=part(root,ball(1).scale(.22,.017,.106),glowMat,firePose.x,.141,firePose.z+.133);glow.name='cabin-glow';
  const coals=new Cutouts(),rng=seed(7489);
  for(let i=0;i<34;i++) {
    const r=.005+rng()*.016;
    coals.add(ball(r).scale(.7,.35,1.9).rotateY(rng()*6),[0xa32208,0xeb4c0d,0xff9b32][i%3],
      firePose.x+(rng()-.5)*.50,.124+rng()*.033,firePose.z+.294+rng()*.115);
  }
  const char=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,emissive:0xff5414,emissiveIntensity:1});
  const coal=coals.finish(root,char);coal.name='cabin-coal-cracks';
  const ash = new T.MeshBasicMaterial({color:0x715351,side:T.DoubleSide,transparent:true,opacity:0,depthWrite:false,forceSinglePass:true});
  const smoke = part(root,new T.PlaneGeometry(.14,.46),ash,firePose.x,.52,firePose.z+.21);
  const smokeClock={value:0};
  ash.onBeforeCompile=shader=>{
    shader.uniforms.smokeAge=smokeClock;
    shader.vertexShader='varying vec2 smokeUv;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsmokeUv=uv;');
    shader.fragmentShader='varying vec2 smokeUv; uniform float smokeAge;\n'+shader.fragmentShader.replace('#include <alphamap_fragment>',`#include <alphamap_fragment>
      float plume = smokeUv.x-.5-.21*sin(smokeUv.y*7.5-smokeAge*2.7);
      diffuseColor.a *= exp(-plume*plume*73.)*smoothstep(.0,.18,smokeUv.y)*(1.-smoothstep(.45,1.,smokeUv.y));`);
  };
  return (f:number,t:number,sinceOff:number)=>{
    clock.value=t;intensity.value=f;flames.visible=f>.017;
    flames.scale.y=.94+.09*Math.sin(t*5.7);
    glow.visible=f>.013;glowMat.opacity=.18*f;char.emissiveIntensity=.69*f + (sinceOff<9 ? .34*Math.exp(-sinceOff*.8):0);
    smoke.visible=true;
    ash.opacity=.16+.045*Math.sin(t*2); smokeClock.value=t;
  };
}
