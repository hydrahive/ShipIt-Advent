import { Vector2 } from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import type { Ctx } from '../core/types';

// Zwei separierbare Gauß-Pässe mit linearen Samples. Vor OutputPass, also im linearen Farbraum.
const gaussian = {
  uniforms: { tDiffuse: { value: null }, stepUv: { value: new Vector2() } },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse;
    uniform vec2 stepUv;
    varying vec2 vUv;
    void main() {
      vec4 c = texture2D(tDiffuse, vUv) * 0.227027;
      c += (texture2D(tDiffuse, vUv - 1.384615 * stepUv)
         +  texture2D(tDiffuse, vUv + 1.384615 * stepUv)) * 0.316216;
      c += (texture2D(tDiffuse, vUv - 3.230769 * stepUv)
         +  texture2D(tDiffuse, vUv + 3.230769 * stepUv)) * 0.070270;
      gl_FragColor = c;
    }
  `,
};

export function createPostFx(ctx: Ctx) {
  const { renderer } = ctx;
  const size = new Vector2();
  let blur = 0;
  let pipeline: ReturnType<typeof makePipeline> | undefined;
  let width = 0, height = 0, pixelRatio = 0;

  function makePipeline() {
    const composer = new EffectComposer(renderer);
    const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.28, 0.32, 0.95);
    const horizontal = new ShaderPass(gaussian);
    const vertical = new ShaderPass(gaussian);
    composer.addPass(new RenderPass(ctx.scene, ctx.camera));
    composer.addPass(bloom);
    composer.addPass(horizontal);
    composer.addPass(vertical);
    composer.addPass(new OutputPass()); // Übernimmt ACES und die sRGB-Ausgabe des Lead-Renderers.
    return { composer, horizontal, vertical };
  }

  function render(dt: number) {
    pipeline ??= makePipeline();
    const { composer, horizontal, vertical } = pipeline;
    renderer.getSize(size);
    const ratio = Math.min(renderer.getPixelRatio(), ctx.quality.level === 'high' ? 1.5 : 1);
    if (pixelRatio !== ratio) { composer.setPixelRatio(ratio); pixelRatio = ratio; }
    if (size.x !== width || size.y !== height) {
      width = size.x; height = size.y;
      composer.setSize(width, height);
    }
    horizontal.enabled = vertical.enabled = blur > 0.001;
    if (horizontal.enabled) {
      horizontal.uniforms.stepUv.value.set(3.4 * blur / width, 0);
      vertical.uniforms.stepUv.value.set(0, 3.4 * blur / height);
    }
    composer.render(dt);
  }

  function applyQuality() {
    ctx.setRenderPass(ctx.quality.level === 'low' ? null : render);
  }
  ctx.events.on('quality:change', applyQuality);
  applyQuality();
  return { setBlur(value: number) { blur = Math.max(0, Math.min(1, value)); } };
}
