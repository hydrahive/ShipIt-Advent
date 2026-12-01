import { loadStartTexture } from './startTextures';
import * as T from 'three';

type Surface = 'fachwerk' | 'schindeldach-schnee' | 'kopfstein-schnee' | 'schnee' | 'fichtenrinde';
const cache = new Map<string, T.Texture>();
function map(name: Surface, channel: 'albedo' | 'normal' | 'roughness') {
  const key = `${name}-${channel}`;
  let texture = cache.get(key);
  if (!texture) {
    texture = loadStartTexture(`${import.meta.env.BASE_URL}textures/dorf/${key}.webp`);
    texture.colorSpace = channel === 'albedo' ? T.SRGBColorSpace : T.NoColorSpace;
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.anisotropy = 4;
    cache.set(key, texture);
  }
  return texture;
}

export function surface(name: Surface, scale = 1) {
  return new T.MeshStandardMaterial({ vertexColors: true, map: map(name, 'albedo'),
    normalMap: map(name, 'normal'), normalScale: new T.Vector2(scale, scale),
    roughnessMap: map(name, 'roughness'), roughness: 1 });
}

/** Mix all three PBR channels on the same UV basis, without an extra draw. */
export function overlay(material: T.MeshStandardMaterial, name: Surface, source: string, mix: string) {
  const albedo = map(name, 'albedo'), normal = map(name, 'normal'), roughness = map(name, 'roughness');
  material.onBeforeCompile = shader => {
    shader.uniforms.dorfAlbedo = { value: albedo };
    shader.uniforms.dorfNormal = { value: normal };
    shader.uniforms.dorfRough = { value: roughness };
    shader.fragmentShader = `uniform sampler2D dorfAlbedo, dorfNormal, dorfRough;\n${source}\n` + shader.fragmentShader
      .replace('#include <map_fragment>', `
         float dorfMix = ${mix};
         ${T.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )',
           'mix(texture2D(map, vMapUv), texture2D(dorfAlbedo, vMapUv), dorfMix)')}
      `)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
         roughnessFactor = mix(roughnessFactor, texture2D(dorfRough, vRoughnessMapUv).g, dorfMix);`)
      .replace('#include <normal_fragment_maps>', T.ShaderChunk.normal_fragment_maps.replace(
        'texture2D( normalMap, vNormalMapUv ).xyz',
        'mix(texture2D(normalMap, vNormalMapUv).xyz, texture2D(dorfNormal, vNormalMapUv).xyz, dorfMix)'));
  };
  material.customProgramCacheKey = () => `dorf-${name}:${source}:${mix}`;
  return material;
}
