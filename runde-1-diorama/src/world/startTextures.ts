import { Texture, TextureLoader, type Object3D, type Mesh, type WebGLRenderer } from 'three';

// Track image completion without waiting for unrelated village models or audio.
const pending = new WeakMap<Texture, Promise<boolean>>();
const loader = new TextureLoader();
export function loadStartTexture(url: string) {
  let settle!: (ok: boolean) => void;
  const ready = new Promise<boolean>(resolve => { settle = resolve; });
  const texture = loader.load(url, () => settle(true), undefined, () => settle(false));
  pending.set(texture, ready);
  return texture;
}

export async function prepareStartTextures(root: Object3D, renderer: WebGLRenderer) {
  const textures = new Set<Texture>();
  root.traverse(object => {
    const material = (object as Mesh).material;
    if (!material) return;
    for (const mat of Array.isArray(material) ? material : [material]) {
      for (const value of Object.values(mat)) if (value instanceof Texture) textures.add(value);
    }
  });
  await Promise.all([...textures].map(async texture => {
    if (await pending.get(texture) === false) return;
    if (texture.image) renderer.initTexture(texture);
  }));
}
