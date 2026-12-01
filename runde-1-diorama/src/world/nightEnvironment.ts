import * as T from 'three';

/** Broad winter skylight and weak snow bounce, without a camera-side softbox.
 * The village directional light already supplies the moon and its shadows. */
export function nightEnvironment(renderer: T.WebGLRenderer) {
  const width = 128, height = 64;
  const data = new Uint16Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const elevation = Math.sin(((y + .5) / height - .5) * Math.PI);
    for (let x = 0; x < width; x++) {
      const azimuth = (x + .5) / width * Math.PI * 2;
      const sky = T.MathUtils.smoothstep(elevation, -.12, .68);
      const openSky = .74 + .26 * Math.cos(azimuth + 1.15);
      const i = (y * width + x) * 4;
      data[i] = T.DataUtils.toHalfFloat(.070 + .075 * sky * openSky);
      data[i + 1] = T.DataUtils.toHalfFloat(.093 + .142 * sky * openSky);
      data[i + 2] = T.DataUtils.toHalfFloat(.146 + .245 * sky * openSky);
      data[i + 3] = T.DataUtils.toHalfFloat(1);
    }
  }
  const source = new T.DataTexture(data, width, height, T.RGBAFormat, T.HalfFloatType);
  source.mapping = T.EquirectangularReflectionMapping;
  source.colorSpace = T.LinearSRGBColorSpace;
  source.minFilter = source.magFilter = T.LinearFilter;
  source.needsUpdate = true;
  const generator = new T.PMREMGenerator(renderer);
  try { return generator.fromEquirectangular(source); }
  finally { source.dispose(); generator.dispose(); }
}
