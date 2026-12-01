import * as T from 'three';
import { ball, box, Cutouts } from '../world/craft';

/** Ein Draw Call für farbige, laufende Fern-Silhouetten; kein Schattenpass. */
export function lifeMiniature(capacity: number) {
  const cut = new Cutouts();
  cut.add(ball(.21),0xffdbc2,0,1.51,0);
  cut.add(ball(.205).scale(1,.54,1.07),0x6a5560,0,1.65,0);
  cut.add(ball(.38).scale(.92,1.30,.72),0xffffff,0,.98,0);
  for(const s of [-1,1]) {
    cut.add(box(.19,.62,.20),0x544d54,s*.151,.332,0);
    cut.add(box(.17,.57,.17).rotateZ(s*.17),0xa48a85,s*.334,1.05,0);
  }
  const part=cut.finish(new T.Group());
  part.material.dispose();
  const clock={value:0};
  const material=new T.MeshBasicMaterial({vertexColors:true});
  material.onBeforeCompile=shader=>{
    shader.uniforms.lifeClock=clock;
    shader.vertexShader=`uniform float lifeClock;\n${shader.vertexShader}`.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      float w=sin(lifeClock*7.9+float(gl_InstanceID)*.88);
      float leg=1.0-smoothstep(.22,.62,position.y);
      float side=sign(position.x);
      transformed.z+=leg*side*w*.24;
      transformed.y+=leg*max(0.,w*side)*.117+abs(w)*.029;
    `);
  };
  const mesh=new T.InstancedMesh(part.geometry,material,Math.max(1,capacity));
  mesh.name='village-life-miniature'; mesh.count=0;mesh.frustumCulled=false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  return { mesh, clock };
}
