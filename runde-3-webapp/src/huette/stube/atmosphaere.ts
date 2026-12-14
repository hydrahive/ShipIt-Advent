import * as T from 'three';
import { part } from './craft';

// Weiche Kontakte an den Wandanschlüssen; das Licht aus dem Feuer bleibt dynamisch.
export function kontakte(welt:T.Scene, kamin:T.Group, ofen:T.Group, baum:T.Group) {
  const schatten=new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;void main(){
      float abstand=length(p);
      gl_FragColor=vec4(.009,.004,.002,.73*(1.-smoothstep(.15,1.,abstand)));
    }`});
  function ao(root:T.Object3D,x:number,y:number,z:number,b:number,h:number,boden=false) {
    const mesh=part(root,new T.PlaneGeometry(b,h),schatten,x,y,z);
    if(boden) mesh.rotation.x=-Math.PI/2;
  }
  for(const x of [-3.35,-1.26,.33,1.35,3.35]) ao(welt,x,1.36,-1.218,.55,5);
  ao(welt,0,2.52,-1.215,10,.64);
  ao(welt,0,.03,-1.213,11,.93);
  ao(kamin,0,.783,.306,1.53,.21);
  ao(kamin,0,.435,-.095,.92,1.05);
  ao(ofen,0,.004,-.18,1.91,1.36,true);
  ao(baum,0,.012,0,2.1,1.86,true);
  ao(kamin,0,-.35,.24,1.95,1.76,true);
}

// R1 post.ts (fbf86e0): warme Lichter in linearem HDR isolieren, erst nach
// dem Bloom tonemappen. Zwei kleine Durchläufe statt der kompletten Mip-Kette.
export function atmosphaere(renderer:T.WebGLRenderer) {
  const hdr=renderer.extensions.has('EXT_color_buffer_float');
  const szene=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType});
  const glanz=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false});
  const ecke=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const flaeche=new T.PlaneGeometry(2,2);
  const schritt=new T.Vector2();
  const pass=(fragmentShader:string)=>new T.Mesh(flaeche,new T.ShaderMaterial({
    depthTest:false,depthWrite:false,uniforms:{bild:{value:szene.texture},bloom:{value:glanz.texture},texel:{value:schritt}},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 v;uniform vec2 texel;uniform sampler2D bild,bloom;\n`+fragmentShader
  }));
  const hell=pass(`void main(){
    vec3 summe=vec3(0.);
    for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){
      vec3 c=clamp(texture2D(bild,v+texel*vec2(float(i),float(j))*2.).rgb,0.,6.);
      float kraft=dot(c,vec3(.39,.55,.06));
      summe+=min(c,vec3(2.6,1.65,.8))*smoothstep(.85,1.88,kraft);
    }
    gl_FragColor=vec4(summe/9.,1.);
  }`);
  const ausgabe=pass(`void main(){
    vec3 c=texture2D(bild,v).rgb;
    vec3 hof=texture2D(bloom,v).rgb*.25;
    for(int i=0;i<8;i++) {
      float a=float(i)*.785398;
      vec2 d=vec2(cos(a),sin(a))*texel;
      hof+=texture2D(bloom,v+7.*d).rgb*.0625+texture2D(bloom,v+16.*d).rgb*.03125;
    }
    c+=hof*vec3(.18,.115,.063);
    c*=vec3(1.055,.986,.91)*(1.-.58*dot(v-.5,v-.5));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    // Erst am Ende im Ausgabefarbraum um eine Quantisierungsstufe streuen.
    float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    gl_FragColor.rgb+=(d-.5)/255.;
  }`);
  renderer.info.autoReset=false;
  return {
    layout(){
      const {width,height}=renderer.domElement;
      szene.setSize(width,height); glanz.setSize(Math.ceil(width/4),Math.ceil(height/4));
      schritt.set(1/width,1/height);
    },
    render(welt:T.Scene,cam:T.Camera){
      renderer.info.reset();
      if(!hdr) return renderer.render(welt,cam);
      renderer.setRenderTarget(szene);renderer.render(welt,cam);
      renderer.setRenderTarget(glanz);renderer.render(hell,ecke);
      renderer.setRenderTarget(null);renderer.render(ausgabe,ecke);
    },
    dispose(){szene.dispose();glanz.dispose();hell.material.dispose();ausgabe.material.dispose();flaeche.dispose();}
  };
}
