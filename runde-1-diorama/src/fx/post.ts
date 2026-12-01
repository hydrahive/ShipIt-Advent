import { DirectionalLight, Vector2 } from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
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
  const bloom = new ScaledBloom(new Vector2(2, 2), .20, .32, .91);
  const vignette = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, amount: { value: .22 } },
    vertexShader: `varying vec2 uvScreen;
      void main() { uvScreen = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float amount; varying vec2 uvScreen;
      void main() {
        vec4 c = texture2D(tDiffuse, uvScreen);
        vec2 v = uvScreen * 2.0 - 1.0;
        gl_FragColor = vec4(c.rgb * (1.0 - amount * smoothstep(.19, 1.65, dot(v,v))), c.a);
      }`,
  });
  const output = new OutputPass();
  let composer: EffectComposer | undefined;
  const size = new Vector2();
  let width = 0, height = 0, ratio = 0, scale = 0;
  function syncShadows() {
    const moon = ctx.villageRoot.getObjectByName('village-moon');
    if (!(moon instanceof DirectionalLight)) return;
    const resolution = ctx.quality.level === 'high' ? 2048 : 1024;
    if (moon.shadow.mapSize.x === resolution) return;
    moon.shadow.mapSize.setScalar(resolution);
    moon.shadow.map?.dispose(); moon.shadow.map = null;
    moon.shadow.needsUpdate = true;
  }
  const off = ctx.events.on('quality:change', syncShadows);
  syncShadows();
  const previousAutoReset = renderer.info.autoReset;
  renderer.info.autoReset = false;
  return {
    info() {
      const active = Boolean(composer && ctx.features.postfx && ctx.quality.level !== 'low');
      const target = bloom.renderTargetBright;
      const moon = ctx.villageRoot.getObjectByName('village-moon');
      return { active, bloom: active ? [target.width, target.height] : null,
        vignette: active ? vignette.uniforms.amount.value : 0,
        pixelRatio: renderer.getPixelRatio(), shadows: renderer.shadowMap.enabled,
        shadowSize: moon instanceof DirectionalLight ? moon.shadow.map?.width ?? 0 : 0,
        buffer: renderer.getDrawingBufferSize(size).toArray() };
    },
    render(dt: number) {
      renderer.info.reset(); // gesamte Frame-Kosten inkl. Schatten, Glas und Fullscreen-Pässen
      if (!ctx.features.postfx || ctx.quality.level === 'low') { renderer.render(scene, camera); return; }
      if (!composer) {
        composer = new EffectComposer(renderer);
        for (const pass of [renderPass, bloom, vignette, output]) composer.addPass(pass);
      }
      renderer.getSize(size);
      const pixelRatio = renderer.getPixelRatio();
      const nextScale = ctx.quality.level === 'high' ? 2 : 1;
      if (width !== size.x || height !== size.y || ratio !== pixelRatio || scale !== nextScale) {
        bloom.scale = scale = nextScale;
        vignette.uniforms.amount.value = scale === 2 ? .27 : .22;
        if (ratio !== pixelRatio) composer.setPixelRatio(ratio = pixelRatio);
        composer.setSize(width = size.x, height = size.y);
      }
      composer.render(dt);
    },
    dispose() {
      off(); renderer.info.autoReset = previousAutoReset;
      composer?.dispose(); bloom.dispose(); vignette.dispose(); output.dispose();
    },
  };
}
