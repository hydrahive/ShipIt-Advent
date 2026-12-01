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
        float radius = .008 + rippleAge * .041;
        float outer = 1. - smoothstep(.00045,.00145,abs(d-radius));
        float inner = 1. - smoothstep(.0004,.0012,abs(d-radius*.69));
        float edge = 1. - smoothstep(.033,.039,length(liquid));
        float fade = 1. - smoothstep(.20,.80,rippleAge);
        gl_FragColor = vec4(.74,.37,.18,edge*fade*max(outer*.86,inner*.60));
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
        // Erst kippen und kurz eintauchen, dann unter die deckende Kakaooberfläche gleiten.
        const dip = .0028 * Math.sin(Math.PI * Math.min(1, u * 3)) + .019 * u ** 1.55;
        pose.position.set(cocoa.x + x + (dipping ? x * u * .18 : 0), surface + .002 + Math.sin(t * 2 + i) * .0007 - dip, cocoa.z + z);
        pose.rotation.set(Math.sin(t * 1.8 + i) * .13 + Math.sin(Math.PI * u) * 1.15, i * .65 + u * 1.6, Math.cos(t * 2 + i) * .10 - Math.sin(Math.PI * u) * .67);
        pose.updateMatrix(); pieces.setMatrixAt(slot++,pose.matrix);
      }
      pieces.count = slot; pieces.visible = slot > 0; pieces.instanceMatrix.needsUpdate = true;
      ring.visible = sinking && age < .80;
      if (ring.visible) {
        const [x,z] = spots[sunk];
        rippleOrigin.value.set(x,z); rippleAge.value = age;
      }
    },
  };
}
