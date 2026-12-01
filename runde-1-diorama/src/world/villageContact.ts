import * as T from 'three';

export const villageContactName = 'village-contact-shadows';
export type Contact = readonly [x:number, z:number, radiusX:number, radiusZ:number, opacity:number];

export function villageContact(spots: readonly Contact[], height: (x:number,z:number)=>number) {
  const geometry = new T.PlaneGeometry(2,2).rotateX(-Math.PI/2);
  const slopes = new Float32Array(spots.length*2), opacity = new Float32Array(spots.length);
  geometry.setAttribute('slope', new T.InstancedBufferAttribute(slopes,2));
  geometry.setAttribute('opacityAtFoot', new T.InstancedBufferAttribute(opacity,1));
  const batch = new T.InstancedMesh(geometry,new T.ShaderMaterial({
    transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-2,
    vertexShader:`attribute vec2 slope; attribute float opacityAtFoot; varying vec2 disc; varying float strength;
      void main(){disc=position.xz; strength=opacityAtFoot;
      vec4 p=instanceMatrix*vec4(position,1.); p.y+=dot(disc,slope);
      gl_Position=projectionMatrix*modelViewMatrix*p;}`,
    fragmentShader:`varying vec2 disc; varying float strength;
      void main(){float a=1.-smoothstep(.08,1.,length(disc)); if (a<.005) discard;
      gl_FragColor=vec4(.036,.054,.084,strength*a*a);}`,
  }),spots.length);
  const transform = new T.Matrix4();
  spots.forEach(([x,z,rx,rz,a],i)=>{
    const y=height(x,z);
    slopes[i*2]=(height(x+rx,z)-height(x-rx,z))*.5;
    slopes[i*2+1]=(height(x,z+rz)-height(x,z-rz))*.5;
    opacity[i]=a;
    batch.setMatrixAt(i,transform.makeScale(rx,1,rz).setPosition(x,y+.045,z));
  });
  batch.instanceMatrix.needsUpdate=true;
  batch.name=villageContactName; batch.visible=false;
  return batch;
}
