import { AdditiveBlending, Color, Group, InstancedMesh, Matrix4, PlaneGeometry, ShaderMaterial, Vector3 } from 'three';
import type { ColorRepresentation } from 'three';
import type { Ctx } from '../core/types';

const capacity = 192;

/** Village-local light origin, linearized Three color, ground radius in meters. */
export function createLanternGlow(ctx: Ctx) {
  const { state, villageRoot, collision } = ctx;
  const lanterns = new Group(); lanterns.name = 'fx-lantern-glow';
  villageRoot.add(lanterns);
  const windows = new Group(); windows.name = 'fx-window-glow'; villageRoot.add(windows);
  function batch(ground: boolean, parent = lanterns) {
    const window = parent === windows;
    const geometry = new PlaneGeometry(2, 2);
    if (ground) geometry.rotateX(-Math.PI / 2);
    const material = new ShaderMaterial({
      blending: AdditiveBlending, transparent: true, depthWrite: false, polygonOffset: ground,
      polygonOffsetFactor: -1, polygonOffsetUnits: -2,
      vertexShader: `varying vec2 v; varying vec3 tint;
        void main() {
          v = uv * 2. - 1.; tint = instanceColor;
          ${ground ? 'gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.);'
            : `vec4 center = modelViewMatrix * instanceMatrix * vec4(0.,0.,0.,1.);
               center.xy += position.xy * vec2(instanceMatrix[0][0], instanceMatrix[1][1]);
               gl_Position = projectionMatrix * center;`}
        }`,
      fragmentShader: `varying vec2 v; varying vec3 tint;
        void main() {
          float r = dot(v,v);
          float falloff = ${window ? 'pow(max(0., 1. - r), 2.) * .49' : ground ? 'pow(max(0., 1. - r), 2.4) * .28' : 'pow(max(0., 1. - r), 4.) * .16'};
          gl_FragColor = vec4(tint, falloff);
        }`,
    });
    const mesh = new InstancedMesh(geometry, material, capacity);
    mesh.name = ground ? 'fx-lantern-pools' : 'fx-lantern-halos';
    mesh.count = 0;
    // Halo expansion is in view space, not included in Three's bounds.
    mesh.frustumCulled = false;
    parent.add(mesh);
    return mesh;
  }
  const pools = batch(true), halos = batch(false);
  const windowPools = batch(true, windows); windowPools.name = 'fx-window-pools';
  const matrix = new Matrix4(), color = new Color();
  function addGlow(pos: Vector3, tint: ColorRepresentation, radius: number, group: 'lantern' | 'window' = 'lantern', outward?: Vector3): boolean {
    const pool = group === 'window' ? windowPools : pools;
    if (pool.count >= capacity || !Number.isFinite(radius) || radius <= 0) return false;
    const i = pool.count;
    color.set(tint);
    const floor = collision.groundHeight(pos.x, pos.z);
    const dx = (collision.groundHeight(pos.x + .7, pos.z) - collision.groundHeight(pos.x - .7, pos.z)) / 1.4;
    const dz = (collision.groundHeight(pos.x, pos.z + .7) - collision.groundHeight(pos.x, pos.z - .7)) / 1.4;
    const heading = group === 'window' && outward ? Math.atan2(outward.x,outward.z) : 0;
    const s = Math.sin(heading), c = Math.cos(heading);
    const width = radius * (group === 'window' ? .64 : 1), length = radius * (group === 'window' ? 1.30 : 1);
    matrix.set(width*c,0,length*s,pos.x, width*(dx*c-dz*s),1,length*(dx*s+dz*c),floor+.075,
      -width*s,0,length*c,pos.z, 0,0,0,1);
    pool.setMatrixAt(i, matrix); pool.setColorAt(i, color);
    matrix.makeScale(radius * .34, radius * .49, 1).setPosition(pos);
    if (group === 'lantern') { halos.setMatrixAt(i, matrix); halos.setColorAt(i, color); }
    for (const mesh of (group === 'lantern' ? [pools, halos] : [pool])) {
      mesh.count++; mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor!.needsUpdate = true;
    }
    return true;
  }
  return {
    addGlow,
    update() {
      const mode = state.current === 'pause' ? state.previous : state.current;
      windows.visible = mode === 'village' || mode === 'sleigh' || mode === 'finale';
      lanterns.visible = windows.visible && state.data.flags.lanterns !== false;
    },
    dispose() {
      lanterns.removeFromParent(); windows.removeFromParent();
      for (const mesh of [pools, halos, windowPools]) { mesh.dispose(); mesh.geometry.dispose(); mesh.material.dispose(); }
    },
  };
}
