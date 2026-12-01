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
  const mat = new T.MeshBasicMaterial({ color: 0xc98d68, transparent: true, depthWrite: false });
  const ring = new T.Mesh(new T.RingGeometry(.9,1,32).rotateX(-Math.PI/2),mat);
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
        pose.rotation.set(Math.sin(t * 1.8 + i) * .13 + u * 1.25, i * .65 + u * 1.6, Math.cos(t * 2 + i) * .10 - u * .9);
        pose.updateMatrix(); pieces.setMatrixAt(slot++,pose.matrix);
      }
      pieces.count = slot; pieces.visible = slot > 0; pieces.instanceMatrix.needsUpdate = true;
      const scale = .006 + age * .023;
      ring.visible = sinking && age < .62;
      if (ring.visible) {
        const [x,z] = spots[sunk];
        // Der Kreis bleibt innerhalb der Tasse, auch von einem Randstück aus.
        ring.position.set(cocoa.x + x * .65,surface + .00055,cocoa.z + z * .65);
        ring.scale.setScalar(scale); mat.opacity = .64 * (1 - age / .62);
      }
    },
  };
}
