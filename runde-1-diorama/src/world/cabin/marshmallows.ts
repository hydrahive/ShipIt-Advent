import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/** Lokale Hüttenmeter. Fünf Stücke und eine Kräuselung in höchstens zwei Draw Calls. */
export function marshmallows(root: T.Group, cocoa: T.Vector3) {
  const surface = cocoa.y - .016;
  const spots = [[.002,.020],[-.020,.007],[-.013,-.016],[.012,-.018],[.022,.003]];
  const pieces = new T.InstancedMesh(new RoundedBoxGeometry(.014,.011,.014,2,.003),
    new T.MeshStandardMaterial({ color: 0xfff0d9, roughness: .86 }), spots.length);
  pieces.name = 'cabin-marshmallows'; pieces.frustumCulled = false;
  pieces.instanceMatrix.setUsage(T.DynamicDrawUsage); root.add(pieces);
  const rippleAge = { value: 0 }, rippleOrigin = { value: new T.Vector2() };
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false,
    uniforms: { rippleAge, rippleOrigin },
    vertexShader: `varying vec2 liquid;
      void main() { liquid = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `varying vec2 liquid;
      uniform float rippleAge; uniform vec2 rippleOrigin;
      void main() {
        float d = length(liquid - rippleOrigin);
        float radius = .006 + rippleAge * .048;
        float outer = 1. - smoothstep(.00065,.0021,abs(d-radius));
        float inner = 1. - smoothstep(.0005,.0017,abs(d-radius*.69));
        float edge = 1. - smoothstep(.033,.039,length(liquid));
        float fade = 1. - smoothstep(.37,.95,rippleAge);
        gl_FragColor = vec4(.93,.52,.28,edge*fade*max(outer*.92,inner*.68));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const ring = new T.Mesh(new T.PlaneGeometry(.080,.080).rotateX(-Math.PI/2),mat);
  ring.position.set(cocoa.x,surface + .0007,cocoa.z);
  ring.name = 'cabin-cocoa-ripple'; ring.visible = false; root.add(ring);
  const pose = new T.Object3D();
  let sunk = 0, age = 0, sinking = false;
  return {
    status: () => ({ floating: spots.length - sunk - Number(sinking), sinking, sunk }),
    tap() {
      if (sinking) return false;
      if (sunk === spots.length) { sunk = 0; return false; }
      age = 0; sinking = true; return true;
    },
    update(dt: number, t: number) {
      if (sinking && (age += dt) >= 1.25) { sunk++; sinking = false; }
      let slot = 0;
      for (let i = sunk; i < spots.length; i++) {
        const [x,z] = spots[i], dipping = sinking && i === sunk;
        const u = dipping ? age / 1.25 : 0;
        // A quick push down, a small buoyant rebound, then the last corner sinks.
        const nudge = Math.sin(Math.PI * Math.min(1, u / .33));
        const sink = T.MathUtils.smoothstep(u, .29, .96);
        const dip = .0042 * nudge + .0175 * sink;
        pose.position.set(cocoa.x + x + .008 * Math.sin(Math.PI * u), surface + .002 + Math.sin(t * 2 + i) * .0007 - dip,
          cocoa.z + z - .008 * u);
        pose.rotation.set(Math.sin(t * 1.8 + i) * .13 + .66 * nudge + 1.5 * sink, i * .65 + u * 2.3,
          Math.cos(t * 2 + i) * .10 - .50 * nudge - .62 * sink);
        pose.updateMatrix(); pieces.setMatrixAt(slot++,pose.matrix);
      }
      pieces.count = slot; pieces.visible = slot > 0; pieces.instanceMatrix.needsUpdate = true;
      ring.visible = sinking && age < .95;
      if (ring.visible) {
        const [x,z] = spots[sunk];
        rippleOrigin.value.set(x,z); rippleAge.value = age;
      }
    },
  };
}
