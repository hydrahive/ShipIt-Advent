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
      // Glattes, gedrehtes Rauschen. Keine gemeinsame Achse der drei Oktaven.
      float hash(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
        q+=dot(q,q.yzx+19.19);
        return fract((q.x+q.y)*q.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
      }
      float wind(vec2 p){
        mat2 r=mat2(1.63,1.19,-1.19,1.63);
        return .57*noise(p)+.29*noise(r*p+3.1)+.14*noise(r*r*p-7.3);
      }
      // p.y=0 is the ember bed. Every tongue has its own moving tip and taper.
      float tongue(vec2 p,float base,float width,float height,float phase) {
        height *= .91 + .09*sin(clock*7.4+phase) + .065*sin(clock*13.8+phase*2.7);
        float rise=clamp(p.y/height,0.,1.);
        float bend=rise*(.058*sin(rise*5.7-clock*4.6+phase)+.042*sin(phase));
        float flicker=noise(vec2(rise*7.4+phase,clock*5.4));
        float span=width*(.12+.88*pow(1.-rise,.82))*(.84+.24*flicker);
        float crosswise=abs(p.x-base-bend)/max(span,.002);
        return (1.-smoothstep(.16,1.32,crosswise))*(1.-smoothstep(.7,1.,rise));
      }
      void main(){vec2 p=vec2(fireUV.x-.5,fireUV.y);
        // R1-Zungen mit schmaler turbulenter Randzone; das Glutbett bleibt ortsfest.
        vec2 flow=p*vec2(4.5,2.7)-vec2(.12*clock,clock*2.35);
        float swirl=wind(flow);
        p.x+=(.07+p.y*.23)*(swirl-.5);
        p.y+=p.y*.31*(wind(flow.yx+3.7)-.5);
        float a=tongue(p,-.257,.137,.66,1.3);
        float b=tongue(p,-.070,.148,.95,3.8);
        float c=tongue(p,.152,.145,.79,5.1);
        float d=tongue(p,.302,.093,.51,7.3);
        float shape=max(max(a,b),max(c,d));
        float grund=exp(-24.*p.x*p.x-29.*(p.y-.18)*(p.y-.18));
        shape=max(shape,.87*grund);
        float heat=shape*(1.-smoothstep(.06,.84,p.y));
        float striation=wind(vec2(p.x*16.+p.y*4.,p.y*6.-clock*4.5));
        heat*=.59+.47*striation+.12*swirl;
        // Lineare HDR-Werte vor ACES. Nur die heißeste Zone bekommt Blauanteil.
        float rise=smoothstep(.22,.96,p.y);
        vec3 col=mix(vec3(.48,.018,.002),vec3(2.12,.39,.016),smoothstep(.04,.75,shape));
        col=mix(col,vec3(2.95,1.05,.092),smoothstep(.17,.68,heat));
        col=mix(col,vec3(3.2,1.92,.59),smoothstep(.69,.97,heat));
        col=mix(col,vec3(.69,.044,.002),rise*.82);
        float envelope=smoothstep(.005,.11,fireUV.y)*(1.-smoothstep(.78,1.,fireUV.y));
        envelope*=1.-smoothstep(.36,.5,abs(fireUV.x-.5));
        gl_FragColor=vec4(col,clamp(shape*envelope*intensity,0.,1.));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const flames=new T.Group();flames.name='cabin-flame';flames.position.set(firePose.x,.162,firePose.z+.289);root.add(flames);
  const card=new T.PlaneGeometry(.61,.53).translate(0,.265,0);
  part(flames,card,fire).renderOrder=1;
  const bett=new T.ShaderMaterial({uniforms:{clock,intensity},
    vertexShader:`varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v; uniform float clock,intensity;
      float hash(vec2 p){return fract(sin(dot(p,vec2(41.8,77.4)))*8391.57);}
      void main(){
        vec2 g=v*vec2(32.,17.);
        g+=vec2(sin(g.y*1.6)+.4*sin(g.x),sin(g.x*1.43));
        vec2 i=floor(g),u=smoothstep(vec2(0.),vec2(1.),fract(g));
        float facette=mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
        float hitze=facette*(.68+.26*sin(clock*3.+facette*13.))*intensity;
        gl_FragColor=vec4(.15+hitze*3.1,.022+hitze*hitze*.67,.003+.022*hitze,1.);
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
  const ash = new T.MeshBasicMaterial({color:0x9b8978,side:T.DoubleSide,transparent:true,opacity:0,depthWrite:false,forceSinglePass:true});
  const smoke = part(root,new T.PlaneGeometry(.31,.43),ash,firePose.x,.55,firePose.z+.263);
  const smokeClock={value:0};
  ash.onBeforeCompile=shader=>{
    shader.uniforms.smokeAge=smokeClock;
    shader.vertexShader='varying vec2 smokeUv;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsmokeUv=uv;');
    shader.fragmentShader='varying vec2 smokeUv; uniform float smokeAge;\n'+shader.fragmentShader.replace('#include <alphamap_fragment>',`#include <alphamap_fragment>
      float plume = smokeUv.x-.5-.21*sin(smokeUv.y*7.5-smokeAge*2.7);
      diffuseColor.a *= (.62+.31*sin(smokeUv.y*16.-smokeAge*4.))*exp(-plume*plume*19.)*smoothstep(.0,.18,smokeUv.y)*(1.-smoothstep(.45,1.,smokeUv.y));`);
  };
  return (f:number,t:number,sinceOff:number)=>{
    clock.value=t;intensity.value=f;flames.visible=f>.017;
    flames.scale.y=.94+.09*Math.sin(t*5.7);
    char.emissiveIntensity=.69*f + (sinceOff<9 ? .34*Math.exp(-sinceOff*.8):0);
    smoke.visible=true;
    ash.opacity=.43+.065*Math.sin(t*2); smokeClock.value=t;
  };
}
