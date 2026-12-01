import { AdditiveBlending, Color, Group, InstancedMesh, Matrix4, PlaneGeometry, ShaderMaterial, Vector3 } from 'three';
import type { ColorRepresentation } from 'three';
import type { Ctx } from '../core/types';

const capacity = 192;

/** Village-local light origin, linearized Three color, ground radius in meters. */
export function createLanternGlow(ctx: Ctx) {
  const { state, villageRoot, collision } = ctx;
  const lanterns = new Group(); lanterns.name = 'fx-lantern-glow';
  villageRoot.add(lanterns);
  function batch(ground: boolean) {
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
          float falloff = ${ground ? 'pow(max(0., 1. - r), 2.4) * .28' : 'pow(max(0., 1. - r), 4.) * .16'};
          gl_FragColor = vec4(tint, falloff);
        }`,
    });
    const mesh = new InstancedMesh(geometry, material, capacity);
    mesh.name = ground ? 'fx-lantern-pools' : 'fx-lantern-halos';
    mesh.count = 0;
    // Halo expansion is in view space, not included in Three's bounds.
    mesh.frustumCulled = false;
    lanterns.add(mesh);
    return mesh;
  }
  const pools = batch(true), halos = batch(false);
  const matrix = new Matrix4(), color = new Color();
  function addGlow(pos: Vector3, tint: ColorRepresentation, radius: number): boolean {
    if (pools.count >= capacity || !Number.isFinite(radius) || radius <= 0) return false;
    const i = pools.count;
    color.set(tint);
    const floor = collision.groundHeight(pos.x, pos.z);
    const dx = (collision.groundHeight(pos.x + .7, pos.z) - collision.groundHeight(pos.x - .7, pos.z)) / 1.4;
    const dz = (collision.groundHeight(pos.x, pos.z + .7) - collision.groundHeight(pos.x, pos.z - .7)) / 1.4;
    matrix.set(radius,0,0,pos.x, radius*dx,1,radius*dz,floor+.075, 0,0,radius,pos.z, 0,0,0,1);
    pools.setMatrixAt(i, matrix); pools.setColorAt(i, color);
    matrix.makeScale(radius * .34, radius * .49, 1).setPosition(pos);
    halos.setMatrixAt(i, matrix); halos.setColorAt(i, color);
    for (const mesh of [pools, halos]) {
      mesh.count++; mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor!.needsUpdate = true;
    }
    return true;
  }
  return {
    addGlow,
    update() {
      const mode = state.current === 'pause' ? state.previous : state.current;
      lanterns.visible = (mode === 'village' || mode === 'sleigh' || mode === 'finale') && state.data.flags.lanterns !== false;
    },
    dispose() {
      lanterns.removeFromParent();
      for (const mesh of [pools, halos]) { mesh.dispose(); mesh.geometry.dispose(); mesh.material.dispose(); }
    },
  };
}
