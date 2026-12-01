import { DirectionalLight, Vector2 } from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { createFinish } from './finish';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import type { Ctx } from '../core/types';

class ScaledBloom extends UnrealBloomPass {
  scale = 1;
  override setSize(width: number, height: number) {
    // UnrealBloomPass halbiert die Eingabe für die erste Mip-Stufe selbst.
    super.setSize(Math.max(2, width * this.scale), Math.max(2, height * this.scale));
  }
}

export function createPost(ctx: Ctx) {
  const { renderer, scene, camera } = ctx;
  const renderPass = new RenderPass(scene, camera);
  // Lineare HDR-Schwelle: warme Lichtkerne bevorzugen, diffusen Schnee nicht anheben.
  const bloom = new ScaledBloom(new Vector2(2, 2), .18, .28, 1.02);
  bloom.materialHighPassFilter.uniforms.smoothWidth.value = .12;
  bloom.materialHighPassFilter.fragmentShader = bloom.materialHighPassFilter.fragmentShader.replace(
    'float v = luminance( texel.xyz );',
    `if (any(isnan(texel.rgb)) || any(isinf(texel.rgb))) texel = vec4(0.0);
     texel.rgb = clamp(texel.rgb, 0.0, 64.0);
     float v = luminance(texel.rgb) + .23 * max(0.0, texel.r - texel.b);`,
  );
  // Äußere Mips ergeben den sanften rotwarmen Lichthof ohne weitere Taps.
  if (ctx.features.filmlook) {
    bloom.bloomTintColors[2].set(1.035, .986, .948);
    bloom.bloomTintColors[3].set(1.10, .946, .856);
    bloom.bloomTintColors[4].set(1.17, .908, .77);
  }
  const finish = createFinish(ctx);
  const output = new OutputPass();
  output.needsSwap = false; // Letzter Pass schreibt direkt auf den Bildschirm.
  let composer: EffectComposer | undefined;
  const size = new Vector2();
  let width = 0, height = 0, ratio = 0, scale = 0, samples = 0;
  // RGBA16F kann weniger Samples als der Default-Framebuffer unterstützen.
  const gl = renderer.getContext() as WebGL2RenderingContext; // Three r187 setzt WebGL2 voraus.
  const supportedSamples: number[] = ctx.features.postfx
    ? Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES) ?? [])
    : [];
  const previousAutoReset = renderer.info.autoReset;
  renderer.info.autoReset = false;
  return {
    update: finish.update,
    info() {
      const active = Boolean(composer && ctx.features.postfx && ctx.quality.level !== 'low');
      const target = bloom.renderTargetBright;
      const moon = ctx.villageRoot.getObjectByName('village-moon');
      return { active, samples: active ? samples : 0, bloom: active ? [target.width, target.height] : null,
        focus: active ? finish.pass.uniforms.focus.value : 0,
        cross: active ? finish.pass.uniforms.cross.value : 0,
        filmlook: active && ctx.features.filmlook,
        bars: active ? finish.pass.uniforms.bars.value : 0,
        warmth: active ? finish.pass.uniforms.warmth.value : 0,
        vignette: active ? finish.pass.uniforms.amount.value : 0,
        pixelRatio: renderer.getPixelRatio(), shadows: renderer.shadowMap.enabled,
        shadowSize: moon instanceof DirectionalLight ? moon.shadow.map?.width ?? 0 : 0,
        buffer: renderer.getDrawingBufferSize(size).toArray() };
    },
    render(dt: number) {
      renderer.info.reset(); // gesamte Frame-Kosten inkl. Schatten, Glas und Fullscreen-Pässen
      if (!ctx.features.postfx || ctx.quality.level === 'low') { renderer.render(scene, camera); return; }
      if (!composer) {
        composer = new EffectComposer(renderer);
        // Nur das Szenen-/Bloom-Ziel benötigt Depth und MSAA, nicht der Finish-Pass.
        composer.renderTarget1.depthBuffer = false;
        composer.renderTarget2.resolveDepthBuffer = false;
        for (const pass of [renderPass, bloom, finish.pass, output]) composer.addPass(pass);
      }
      renderer.getSize(size);
      const pixelRatio = renderer.getPixelRatio();
      const nextScale = ctx.quality.level === 'high' ? 2 : 1;
      if (width !== size.x || height !== size.y || ratio !== pixelRatio || scale !== nextScale) {
        bloom.scale = scale = nextScale;
        const requested = scale === 2 ? 4 : 2;
        const target = composer.renderTarget2;
        const actual = Math.min(requested, Math.max(0, ...supportedSamples));
        if (samples !== actual) {
          target.dispose(); // GPU-Framebuffer mit anderer Samplezahl neu anlegen.
          target.samples = samples = actual;
        }
        finish.pass.uniforms.amount.value = scale === 2 ? .27 : .22;
        if (ratio !== pixelRatio) composer.setPixelRatio(ratio = pixelRatio);
        composer.setSize(width = size.x, height = size.y);
        finish.pass.uniforms.texel.value.set(1 / composer.renderTarget1.width, 1 / composer.renderTarget1.height);
      }
      composer.render(dt);
      // Nach dem einzigen Swap des Stacks wieder dasselbe RT für die Szene nutzen.
      if (composer.readBuffer !== composer.renderTarget2) composer.swapBuffers();
    },
    dispose() {
      renderer.info.autoReset = previousAutoReset;
      composer?.dispose(); bloom.dispose(); finish.dispose(); output.dispose();
    },
  };
}
