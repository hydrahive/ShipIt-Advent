import * as T from 'three';

export function walnut(repeatsU = 3, repeatsV = 1, coated = true) {
  const loader = new T.TextureLoader();
  const load = (name: string, colorSpace: T.ColorSpace = T.NoColorSpace) => {
    const texture = loader.load(`${import.meta.env.BASE_URL}textures/realismus/walnut-${name}.webp`);
    texture.colorSpace = colorSpace;
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.repeat.set(repeatsU, repeatsV);
    texture.anisotropy = 4;
    return texture;
  };
  return new T.MeshPhysicalMaterial({ map: load('albedo', T.SRGBColorSpace), normalMap: load('normal'),
    normalScale: new T.Vector2(.27, .27), roughnessMap: load('roughness'), roughness: coated ? .85 : 1,
    clearcoat: coated ? .45 : .10, clearcoatRoughness: .21 });
}
