import * as T from 'three';
import { seed } from '../craft';
import { walnut } from '../walnut';

// Wiederverwendung des registrierten Walnuss-PBR-Satzes; die UVs geben jedem
// Bohlenstück einen anderen Ausschnitt statt an jeder Fuge identisch anzufangen.
export function cabinTimber() {
  const material=walnut(1.7,.34,false);
  material.vertexColors=true; material.normalScale.set(.66,.62);
  return material;
}

function grain(wool:boolean) {
  const n=128, rng=seed(wool?77:910), pixels=new Uint8Array(n*n);
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    const fine=wool ? Math.cos(x*Math.PI/2)*Math.cos(y*Math.PI/2) : Math.sin(x*.49)*Math.sin(y*.57)+.45*Math.sin(x*.19-y*.29);
    pixels[y*n+x]=Math.round(142+(wool?20:35)*fine+(rng()-.5)*(wool?13:43));
  }
  const map=new T.DataTexture(pixels,n,n,T.RedFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping; map.magFilter=T.LinearFilter; map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true; map.repeat.set(wool?8:2,wool?8:2); map.needsUpdate=true;
  return map;
}

export function cabinStone() {
  const loader=new T.TextureLoader();
  const get=(name:string,space:T.ColorSpace=T.NoColorSpace)=>{
    const t=loader.load(`${import.meta.env.BASE_URL}textures/innen/stein-${name}.webp`);
    t.colorSpace=space;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
  };
  return new T.MeshStandardMaterial({vertexColors:true,map:get('albedo',T.SRGBColorSpace),normalMap:get('normal'),
    roughnessMap:get('roughness'),roughness:1,normalScale:new T.Vector2(.80,.80)});
}
export function cabinWool() { return new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.96,
  sheen:.58,sheenRoughness:.84,sheenColor:new T.Color(0xad7763),bumpMap:grain(true),bumpScale:.012}); }
