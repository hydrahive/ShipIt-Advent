import { Vector3 } from 'three';
import type { Ctx, EventName, GameState } from './types';

const eventNames: EventName[] = ['state:change', 'shake', 'quality:change', 'interact', 'dialog:open', 'dialog:close', 'quest:update', 'present:delivered', 'star:collected', 'snowball:hit', 'sleigh:enter', 'sleigh:exit', 'door:enter', 'door:exit', 'finale:start', 'music:toggle', 'location:change'];

export function createDebug(ctx: Ctx, parent: HTMLElement, controls: {
  place(position: Vector3, yaw?: number): void;
  look(dx: number, dy: number): void;
  skipFlyin(): void;
  anchors(): Record<string, Vector3>;
  fxInfo(): unknown;
  step?(dt: number, draw?: boolean): void;
}) {
  if (!ctx.debug) return { update(_dt: number) {} };
  // Nur im expliziten GPU-Profil: laufenden Draw dem synchronen WebGL-Link zuordnen.
  const gpu = Reflect.get(window, '__SHIPIT_GPU_TRACE__');
  if (gpu) {
    const renderer = ctx.renderer;
    const render = renderer.renderBufferDirect.bind(renderer);
    renderer.renderBufferDirect = (...args) => {
      const [camera, , geometry, material, object] = args;
      const path: string[] = [];
      for (let node: typeof object | null = object; node; node = node.parent) path.unshift(node.name || node.type);
      gpu.draw = { path: path.join('/'), id: object.id, geometry: geometry.type, material: material.name || material.type,
        side: material.side, castShadow: object.castShadow, camera: camera.name, state: ctx.state.current, environment: Boolean(ctx.scene.environment) };
      try { return render(...args); } finally { gpu.draw = null; }
    };
    gpu.programs = () => renderer.info.programs?.map((p) => ({ id: p.id, name: p.name, usedTimes: p.usedTimes }));
    if (gpu.native) renderer.debug.onShaderError = (gl, prog, vert, frag) => {
      const shaders = [vert, frag];
      console.error('LINKFAIL ' + JSON.stringify({ draw: gpu.draw, programs: gpu.programs(),
        glError: gl.getError(), info: gl.getProgramInfoLog(prog), lost: gl.isContextLost(),
        logs: shaders.map((s) => ({ compiled: gl.getShaderParameter(s, gl.COMPILE_STATUS), log: gl.getShaderInfoLog(s) })),
        defines: shaders.map((s) => gl.getShaderSource(s)?.match(/^#define (?:DOUBLE_SIDED|USE_\w+|SHADOWMAP_TYPE_\w+|DEPTH_PACKING)\b[^\n]*/gm)) }));
    };
  }
  const log: { name: EventName; payload: unknown }[] = [];
  for (const name of eventNames) ctx.events.on(name, (payload) => {
    log.push({ name, payload }); if (log.length > 300) log.shift();
  });
  const panel = document.createElement('pre'); panel.id = 'debug-panel'; parent.querySelector('.ship-ui')?.append(panel);
  let fps = 0, elapsed = 0;
  const info = () => ({ fps, render: { ...ctx.renderer.info.render }, memory: { ...ctx.renderer.info.memory } });
  Object.assign(window, { __SHIPIT_SCENE__: ctx.scene, __SHIPIT__: {
    state: () => ctx.state.current,
    go: (next: GameState) => ctx.state.go(next),
    info,
    ...(controls.step && { manualClock: true, step: controls.step }),
    object: (name: string) => { const object = ctx.scene.getObjectByName(name) as (import('three').InstancedMesh & import('three').Mesh<import('three').BufferGeometry, import('three').MeshStandardMaterial>) | undefined; return object && { visible: object.visible, count: object.count, xyz: object.instanceMatrix?.array.slice(12, 15).join(','), vertexVersion: (object.geometry?.attributes.position as import('three').BufferAttribute | undefined)?.version, glow: object.material?.emissiveIntensity }; },
    fxInfo: controls.fxInfo,
    teleport(x: number, z: number) {
      if (!Number.isFinite(x) || !Number.isFinite(z) || !['village', 'interior'].includes(ctx.state.current)) return false;
      controls.place(new Vector3(x, ctx.collision.groundHeight(x, z), z), ctx.player.yaw); return true;
    },
    interactNearest: () => ctx.interact.trigger(),
    look: controls.look,
    skipFlyin: controls.skipFlyin,
    finale() {
      if (!ctx.features.finale || ctx.state.current !== 'village') return false;
      ctx.events.emit('finale:start', {}); return true;
    },
    flags: ctx.features,
    events: log,
    anchors: () => Object.fromEntries(Object.entries(controls.anchors()).map(([id, p]) => [id, p.toArray()])),
    snapshot: () => ({ data: structuredClone(ctx.state.data), position: ctx.player.position.toArray(), yaw: ctx.player.yaw,
      ground: ctx.collision.groundHeight(ctx.player.position.x, ctx.player.position.z),
      camera: ctx.camera.position.toArray(), pitch: Math.asin(ctx.camera.getWorldDirection(new Vector3()).y), roll: ctx.camera.rotation.z, lock: ctx.input.locked,
      nearest: ctx.interact.nearest()?.id, roots: { desk: ctx.deskRoot.visible, village: ctx.villageRoot.visible, interiors: ctx.interiorsRoot.visible } }),
  } });
  return {
    update(dt: number) {
      fps += (1 / Math.max(dt, .001) - fps) * .07;
      elapsed += dt;
      if (elapsed < .25) return;
      elapsed = 0;
      panel.textContent = `${ctx.state.current} · ${Math.round(fps)} FPS · ${info().render.calls} Draw Calls`;
    },
  };
}
