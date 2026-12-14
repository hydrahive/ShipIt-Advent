import * as T from 'three';
import { ball, Cutouts, part, seed } from './craft';
const firePose = new T.Vector3();

export function fireVisual(root:T.Group) {
  const intensity={value:1}, clock={value:0};
  const fire=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    blending:T.AdditiveBlending,uniforms:{intensity,clock},
    vertexShader:`varying vec2 fireUV; varying float phase;
      void main(){fireUV=uv; phase=modelMatrix[0].z*2.7;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 fireUV; varying float phase; uniform float intensity,clock;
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
        return (1.-smoothstep(.05,1.4,crosswise))*(1.-smoothstep(.58,1.,rise));
      }
      void main(){vec2 p=vec2(fireUV.x-.5,fireUV.y);
        float time=clock+phase;
        vec2 flow=p*vec2(4.,3.)-vec2(phase,time*1.63);
        float swirl=noise(flow)+.44*noise(flow*2.23)+.19*noise(flow*5.2);
        p.x+=.19*(swirl-.79)*(.29+p.y);
        p.x+=.105*(noise(p*vec2(6.,10.)-vec2(0.,clock*4.))-.5)*(.35+p.y);
        p.y+=.10*(noise(p*vec2(13.,6.)-vec2(0.,clock*6.))-.5);
        float a=tongue(p,-.257,.137,.66,1.3);
        float b=tongue(p,-.070,.148,.95,3.8);
        float c=tongue(p,.152,.145,.79,5.1);
        float d=tongue(p,.302,.093,.51,7.3);
        float shape=max(max(a,b),max(c,d));
        float envelope=smoothstep(0.,.09,fireUV.y)*(1.-smoothstep(.78,1.,fireUV.y));
        envelope*=1.-smoothstep(.36,.5,abs(fireUV.x-.5));
        float heat=shape*(1.-smoothstep(.18,.89,p.y));
        float striation=noise(vec2(p.x*24.+p.y*5.,p.y*13.-clock*7.5));
        heat*=.64+.42*striation;
        float filaments=smoothstep(.04,.77,swirl*.52+striation*.33+heat*.5);
        vec3 col=mix(vec3(.48,.016,.002),vec3(2.4,.48,.026),smoothstep(.025,.56,shape));
        col=mix(col,vec3(3.2,1.62,.49),smoothstep(.44,.94,heat));
        gl_FragColor=vec4(col,shape*envelope*intensity*filaments*.85);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const flames=new T.Group();flames.name='cabin-flame';flames.position.set(firePose.x,.183,firePose.z+.271);root.add(flames);
  // Versetzte Tiefen und Phasen: keine flächige Silhouette vor den Scheiten.
  const card=new T.PlaneGeometry(.61,.51).translate(0,.255,0);
  for(const [x,z,winkel,breite,hoehe] of [[0,0,.03,1,1],[-.066,-.083,-.96,.79,.91],[.088,-.073,.98,.78,.85]]) {
    const zunge=part(flames,card,fire,x,0,z);
    zunge.rotation.y=winkel; zunge.scale.set(breite,hoehe,1); zunge.renderOrder=1;
  }
  const bett=new T.ShaderMaterial({uniforms:{clock,intensity},
    vertexShader:`varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v; uniform float clock,intensity;
      float hash(vec2 p){return fract(sin(dot(p,vec2(41.8,77.4)))*8391.57);}
      void main(){
        vec2 g=v*vec2(49.,26.);
        float facette=hash(floor(g));
        float kern=1.-smoothstep(.12,.65,length(fract(g)-.5));
        float hitze=kern*facette*(.79+.21*sin(clock*3.+facette*13.))*intensity;
        gl_FragColor=vec4(.068+hitze*2.8,.01+hitze*hitze*.59,.003+.022*hitze,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  part(root,new T.PlaneGeometry(.63,.39).rotateX(-Math.PI/2),bett,0,.142,.228);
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
    char.emissiveIntensity=.69*f + (sinceOff<9 ? .34*Math.exp(-sinceOff*.8):0);
    smoke.visible=true;
    ash.opacity=.16+.045*Math.sin(t*2); smokeClock.value=t;
  };
}
