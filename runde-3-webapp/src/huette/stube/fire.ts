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
  // Schwarze Asche zwischen vereinzelten, glimmenden Bruchstücken. Zwei
  // gegensinnig pulsierende Gruppen, jede mit eigenen Kerntemperaturen.
  const rng=seed(7489);
  const kohlen=[0,1].map(gruppe=>{
    const stuecke=new Cutouts();
    for(let i=0;i<13;i++) {
      const r=.006+.022*rng()**1.4;
      const g=ball(r).scale(.62+.52*rng(),.34+.31*rng(),1.1+.92*rng());
      g.rotateY(rng()*Math.PI).rotateZ((rng()-.5)*.49);
      stuecke.add(g,[0x872404,0xff7214,0xc73106,0xffae36][Math.floor(rng()*4)],
        (rng()-.5)*.54,.145+.012*rng(),.21+rng()*.225);
    }
    const material=new T.MeshBasicMaterial({vertexColors:true});
    stuecke.finish(root,material).name=`glut-${gruppe}`;
    return material;
  });
  // Zwei räumlich versetzte, gegenläufige Schwaden im Abzug. Ihre Ränder
  // laufen vollständig aus, bevor sie auf den Sturz treffen.
  for(const [x,z,phase] of [[-.075,.32,0],[.085,.246,3.8]]) {
    const rauch=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{clock,phase:{value:phase}},
      vertexShader:`varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 v;uniform float clock,phase;
        void main(){
          float t=clock*1.35+phase;
          float x=v.x-.5-.15*sin(v.y*6.-t)-.052*cos(v.y*12.-1.4*t);
          float f=exp(-x*x*mix(74.,16.,v.y));
          f*=smoothstep(.0,.21,v.y)*(1.-smoothstep(.60,1.,v.y));
          f*=smoothstep(0.,.16,min(v.x,1.-v.x));
          gl_FragColor=vec4(.051,.035,.026,.29*f*(.76+.24*sin(v.y*14.-t*1.6)));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`});
    const schwade=part(root,new T.PlaneGeometry(.31,.345),rauch,x,.536,z);
    schwade.renderOrder=2;
  }
  return (f:number,t:number)=>{
    clock.value=t; intensity.value=f;
    flames.scale.y=.94+.09*Math.sin(t*5.7);
    kohlen[0].color.setScalar(f*(1.31+.52*Math.sin(2.4*t)));
    kohlen[1].color.setScalar(f*(1.12+.6*Math.cos(1.81*t+.7)));
  };
}
