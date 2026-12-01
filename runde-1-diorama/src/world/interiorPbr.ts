import * as T from 'three';
import { Cutouts } from './craft';

type Surface = 'eiche' | 'paneel' | 'putz' | 'stein';
const materials = new Map<Surface,T.MeshStandardMaterial>();
function surface(name: Surface) {
  const cached = materials.get(name);
  if (cached) return cached;
  const load = (channel: 'albedo' | 'normal' | 'roughness') => {
    const texture = new T.TextureLoader().load(`${import.meta.env.BASE_URL}textures/innen/${name}-${channel}.webp`);
    texture.colorSpace = channel === 'albedo' ? T.SRGBColorSpace : T.NoColorSpace;
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.anisotropy = 4;
    return texture;
  };
  const r = name === 'putz' ? .48 : name === 'stein' ? 1 : .72;
  const material = new T.MeshStandardMaterial({vertexColors:true, map:load('albedo'), normalMap:load('normal'),
    roughnessMap:load('roughness'), roughness:1, normalScale:new T.Vector2(r,r)});
  materials.set(name,material); return material;
}

/** Meter-UVs auf der jeweils dominanten Ebene, durchgehend über alle Werkstücke. */
export function finishInteriorSurface(batch: Cutouts, root: T.Group, name: Surface, tileW: number, tileH: number, room?: {hw:number;hd:number;h:number}) {
  const mesh = batch.finish(root,surface(name));
  mesh.name = `interior-surface:${name}`;
  const { position:p, normal:n, uv } = mesh.geometry.attributes;
  const color=mesh.geometry.attributes.color;
  for (let i=0;i<p.count;i++) {
    const nx=n.getX(i), ny=n.getY(i), nz=n.getZ(i);
    const u = Math.abs(nx) > Math.abs(nz) ? p.getZ(i) : p.getX(i);
    const v = Math.abs(ny) > .71 ? -p.getZ(i) : p.getY(i);
    const sign = Math.abs(ny)>.71 ? Math.sign(ny) : Math.abs(nx)>Math.abs(nz) ? -Math.sign(nx) : Math.sign(nz);
    uv.setXY(i, u * sign / tileW, v / tileH);
    if (room) {
      // Große Flächen sind unterteilt, damit der weiche AO-Streifen an den Kanten bleibt.
      const x=Math.abs(p.getX(i)), y=p.getY(i), z=Math.abs(p.getZ(i));
      const edgeX=1-T.MathUtils.smoothstep(room.hw-x,.03,.62);
      const edgeZ=1-T.MathUtils.smoothstep(room.hd-z,.03,.62);
      const base=1-T.MathUtils.smoothstep(y,.02,.57);
      const top=T.MathUtils.smoothstep(y,room.h-.8,room.h-.02);
      const ao = Math.abs(ny) > .71 ? 1 - .25 * Math.max(edgeX,edgeZ)
        : 1 - .26 * Math.max(base, top*.65, (Math.abs(nx) > Math.abs(nz) ? edgeZ : edgeX));
      color.setXYZ(i,color.getX(i)*ao,color.getY(i)*ao,color.getZ(i)*ao);
    }
  }
  uv.needsUpdate = true;
  mesh.receiveShadow = true;
  return mesh;
}
