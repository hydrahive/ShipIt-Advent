import { AdditiveBlending, BufferGeometry, DoubleSide, Float32BufferAttribute, Group,
  Color, IcosahedronGeometry, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, ShaderMaterial, Vector3 } from 'three';
import type { Ctx } from '../core/types';
import { createMoteBatch } from './motes';

export function createFinale(ctx: Ctx, anchors: Record<string, Vector3>) {
  const { events, state, features, villageRoot, audio, hud, layout } = ctx;
  const stage = new Group(); stage.name = 'fx-finale'; stage.visible = false; villageRoot.add(stage);
  const tree = anchors.tree ?? new Vector3(layout.BIG_TREE.x, 0, layout.BIG_TREE.z);
  const bulbMaterial = new MeshBasicMaterial({ color: new Color(1.75, 1.4, .94) });
  const bulbs = new InstancedMesh(new IcosahedronGeometry(.15, 0), bulbMaterial, 121);
  bulbs.name = 'fx-tree-lights'; bulbs.position.copy(tree); stage.add(bulbs);
  const pose = new Object3D();
  const shades = [new Color(1.0, .68, .25), new Color(1.0, .18, .24), new Color(.26, .95, .83)];
  for (let i = 0; i < 120; i++) {
    const tier = Math.floor(i / 30), a = i / 30 * 2 * Math.PI + tier * .7;
    const r = 4.46 - .9 * tier;
    pose.position.set(Math.cos(a) * r, 1.84 + tier * 2.17 + .34 * Math.cos(a * 3), Math.sin(a) * r);
    pose.scale.setScalar(1); pose.updateMatrix(); bulbs.setMatrixAt(i, pose.matrix); bulbs.setColorAt(i, shades[(i + tier) % 3]);
  }
  pose.position.set(0, layout.BIG_TREE.height - 1.55, .28); pose.scale.setScalar(2.7); pose.updateMatrix();
  bulbs.setMatrixAt(120, pose.matrix); bulbs.setColorAt(120, shades[0]);

  const ribbonGeometry = new BufferGeometry();
  const coords: number[] = [], uv: number[] = [], indices: number[] = [];
  for (let i = 0; i <= 96; i++) {
    const u = i / 96, x = (u - .5) * 55;
    const z = -32 + 5.5 * Math.sin(u * Math.PI * 3.4) + x * x * .014;
    const y = 16.8 + 1.5 * Math.cos(u * 7.7) + .043 * x;
    coords.push(x, y, z, x, y + 9.5, z - 1.5); uv.push(u, 0, u, 1);
    if (i < 96) { const j = i * 2; indices.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); }
  }
  ribbonGeometry.setAttribute('position', new Float32BufferAttribute(coords, 3));
  ribbonGeometry.setAttribute('uv', new Float32BufferAttribute(uv, 2)); ribbonGeometry.setIndex(indices);
  const ribbonMaterial = new ShaderMaterial({
    side: DoubleSide, transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { time: { value: 0 }, gain: { value: 0 } },
    vertexShader: `uniform float time; varying vec2 band;
      void main() { band = uv; vec3 p = position;
        p.y += sin(uv.x * 17.0 + time * .78) * 1.45;
        p.z += cos(uv.x * 23.0 - time * .57) * 1.3;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0);
      }`,
    fragmentShader: `uniform float time, gain; varying vec2 band;
      void main() {
        float rays = .68 + .18 * sin(band.x * 263.0 + time) + .13 * sin(band.x * 139.0 - time * 1.4);
        float edges = smoothstep(0.0,.13,band.x) * (1.0-smoothstep(.86,1.0,band.x));
        float vertical = smoothstep(0.0,.14,band.y) * pow(max(0.0, 1.0 - band.y), 1.8);
        vec3 c = mix(vec3(.05,1.1,.62),vec3(.46,.19,1.0),smoothstep(.15,.83,band.y));
        gl_FragColor = vec4(c, rays * vertical * edges * gain * .74);
        #include <colorspace_fragment>
      }`,
  });
  stage.add(new Mesh(ribbonGeometry, ribbonMaterial));
  const fireworks = createMoteBatch(ctx, stage, 'fx-fireworks', 380, true);
  const centers = [new Vector3(-7.3, 12.2, -15), new Vector3(8.7, 14.8, -20), new Vector3(-1, 21, -25),
    new Vector3(13.5, 11.6, -23), new Vector3(-12.4, 17.0, -22)];
  let age = -1, next = .22, shot = 0, choir = false;
  const off = [events.on('finale:start', () => {
    if (!features.finale || age >= 0 || state.current !== 'village') return;
    age = 0; next = .22; shot = 0; choir = false; stage.visible = true;
    if (features.music) audio.music('finale');
    hud.toast('Geschafft! Frohe Weihnachten! Schau zum Licht über dem Dorfplatz.', 6500);
  }), events.on('state:change', ({ to }) => {
    if (to === 'desk' || to === 'flyout') { age = -1; stage.visible = false; fireworks.clear(); }
  })];
  return {
    update(dt: number) {
      if (age < 0 || state.current !== 'village') return;
      age += dt;
      const glow = Math.min(1, age * 1.25);
      bulbMaterial.color.setRGB(1.75 * glow, 1.4 * glow, .94 * glow);
      ribbonMaterial.uniforms.time.value = age;
      ribbonMaterial.uniforms.gain.value = Math.min(1, age * .62);
      if (!choir && age >= 9) {
        choir = true;
        // Der eigene Finaletrack hat keinen Chor; danach übernimmt der bestehende Kapellenchor.
        if (features.music) audio.music('chapel');
      }
      if (age >= next && shot < 8) {
        const center = centers[shot % centers.length];
        const count = { low: 48, medium: 82, high: 116 }[ctx.quality.level];
        for (let i = 0; i < count; i++) {
          const y = 2 * (i + .5) / count - 1, ring = Math.sqrt(1 - y * y), a = i * 2.39996;
          const speed = 3.3 + Math.random() * 2.1;
          fireworks.spawn(center, speed * ring * Math.cos(a), speed * y, speed * ring * Math.sin(a),
            1.15 + Math.random() * .72, .24 + Math.random() * .15, .95, 4, 2.4, (shot % 3 + .3) / 3);
        }
        audio.sfx('firework', { at: center });
        next += 1.17; shot++;
      }
      fireworks.update(dt);
    },
    dispose() {
      off.forEach(fn => fn()); fireworks.dispose(); stage.removeFromParent();
      bulbs.dispose(); bulbs.geometry.dispose(); bulbMaterial.dispose(); ribbonGeometry.dispose(); ribbonMaterial.dispose();
    },
  };
}
